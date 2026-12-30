import { range } from "../../../lib/math";
import { VALID, TRAIN } from "./book";
import { ADAMW, adamwStep, clip, layout, lossOf, newMemory, start, type Memory, type Shape } from "./tinyLm";

/**
 * A training run of the tiny letter model, one optimizer step at a time, as a large run is organized: a learning-rate
 * schedule, batches made of micro-batches, AdamW with weight decay, optional gradient clipping, validation loss, and
 * checkpoints. Batches depend only on the seed and the step number, so a run resumed from a checkpoint reads the same
 * data it would have read without the crash.
 */
export type Decay = "constant" | "cosine" | "linear";
export type Schedule = {
  peak: number;
  warmup: number;
  decay: Decay;
  /** The learning rate at the last step, as a share of the peak. */
  floor: number;
};

/** Linear warmup to the peak, then the decay down to `floor × peak` at the last step. */
export function rateAt({ peak, warmup, decay, floor }: Schedule, step: number, total: number): number {
  if (step < warmup) return (peak * (step + 1)) / warmup;
  const done = total > warmup ? Math.min(1, (step - warmup) / (total - warmup)) : 1;
  const left = decay === "constant" ? 1 : decay === "linear" ? 1 - done : 0.5 * (1 + Math.cos(Math.PI * done));
  return peak * (floor + (1 - floor) * left);
}

export type Config = {
  readonly shape: Shape;
  readonly steps: number;
  /** Sequences per optimizer step. */
  readonly batch: number;
  /** Sequences per pass through the model. `batch / micro` passes are added up before each step. */
  readonly micro: number;
  readonly schedule: Schedule;
  /** The largest gradient length allowed, or null for no clipping. */
  readonly clip: number | null;
  readonly decay: number;
  readonly seed: number;
  /** Measure the validation loss every this many steps, and at the end. */
  readonly evalEvery: number;
  /** How large the starting weights are. 1 is the usual size. */
  readonly gain: number;
};

const SMALL: Shape = { context: 6, embed: 8, hidden: 64 };
export const BASE: Config = {
  shape: SMALL,
  steps: 600,
  batch: 32,
  micro: 32,
  schedule: { peak: 0.01, warmup: 30, decay: "cosine", floor: 0.1 },
  clip: 1,
  decay: 0.1,
  seed: 1,
  evalEvery: 50,
  gain: 1,
};

export type Point = { step: number; loss: number; rate: number; norm: number; val: number | null };
/** The steps of a log that measured the validation loss, as chart points. */
export const valPoints = (log: readonly Point[]) => log.filter((p) => p.val !== null).map((p) => [p.step, p.val!] as const);

/** Everything needed to continue a run. Without `memory`, AdamW starts its averages from zero again. */
type Checkpoint = { step: number; params: Float64Array; memory: Memory | null; log: readonly Point[] };

function hash(a: number, b: number, c: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}

/** The places in the training text that make up sequence `from` to `from + count` of step `step`. */
function positions(seed: number, step: number, from: number, count: number, context: number): Int32Array {
  const room = TRAIN.length - context;
  return Int32Array.from({ length: count }, (_, i) => context + (hash(seed, step, from + i) % room));
}

const VALID_AT = (context: number) => Int32Array.from(range(1000), (i) => context + Math.floor((i * (VALID.length - context)) / 1000));
const validLoss = (shape: Shape, p: Float64Array) => lossOf(shape, p, VALID, VALID_AT(shape.context));

/** The gradient of one optimizer step, added up over its micro-batches. */
export function batchGradient(config: Config, p: Float64Array, step: number): { loss: number; grad: Float64Array } {
  const grad = new Float64Array(p.length);
  let loss = 0;
  const parts = config.batch / config.micro;
  for (let k = 0; k < parts; k++) {
    const part = new Float64Array(p.length);
    loss += lossOf(config.shape, p, TRAIN, positions(config.seed, step, k * config.micro, config.micro, config.shape.context), part) / parts;
    for (let i = 0; i < grad.length; i++) grad[i]! += part[i]! / parts;
  }
  return { loss, grad };
}

export class Run {
  readonly config: Config;
  readonly params: Float64Array;
  memory: Memory;
  at: number;
  readonly log: Point[];

  constructor(config: Config, from?: Checkpoint) {
    this.config = config;
    this.params = from ? from.params.slice() : start(config.shape, config.seed, config.gain);
    this.memory = from?.memory ? { m: from.memory.m.slice(), v: from.memory.v.slice(), t: from.memory.t } : newMemory(this.params.length);
    this.at = from?.step ?? 0;
    this.log = from ? [...from.log] : [];
  }

  get done() {
    return this.at >= this.config.steps;
  }

  /** One optimizer step. Called `step` so that `useTraining` can drive it. */
  step() {
    if (this.done) return;
    const c = this.config;
    const { loss, grad } = batchGradient(c, this.params, this.at);
    const norm = c.clip === null ? Math.sqrt(grad.reduce((s, g) => s + g * g, 0)) : clip(grad, c.clip);
    const rate = rateAt(c.schedule, this.at, c.steps);
    adamwStep(this.params, grad, this.memory, rate, { ...ADAMW, decay: c.decay });
    this.at++;
    const measure = this.at === c.steps || (c.evalEvery > 0 && this.at % c.evalEvery === 0);
    this.log.push({ step: this.at, loss, rate, norm, val: measure ? validLoss(c.shape, this.params) : null });
  }

  save(withMemory = true): Checkpoint {
    return {
      step: this.at,
      params: this.params.slice(),
      memory: withMemory ? { m: this.memory.m.slice(), v: this.memory.v.slice(), t: this.memory.t } : null,
      log: [...this.log],
    };
  }
}

/** Runs a configuration to the end. */
export function train(config: Config): Run {
  const r = new Run(config);
  while (!r.done) r.step();
  return r;
}

/**
 * The share of hidden neurons that still fire for at least one validation example. A neuron that never fires gets no
 * gradient. When every neuron is silent, no gradient reaches the first layer, and the model can only learn how often each
 * letter appears.
 */
export function aliveShare(shape: Shape, p: Float64Array): number {
  const o = layout(shape);
  const n = shape.context * shape.embed;
  const at = VALID_AT(shape.context).subarray(0, 300);
  const alive = new Uint8Array(shape.hidden);
  const x = new Float64Array(n);
  for (const pos of at) {
    for (let k = 0; k < shape.context; k++) x.set(p.subarray(VALID[pos - shape.context + k]! * shape.embed, (VALID[pos - shape.context + k]! + 1) * shape.embed), k * shape.embed);
    for (let j = 0; j < shape.hidden; j++) {
      let s = p[o.b1 + j]!;
      for (let i = 0; i < n; i++) s += p[o.w1 + j * n + i]! * x[i]!;
      if (s > 0) alive[j] = 1;
    }
  }
  return alive.reduce((a, b) => a + b, 0) / shape.hidden;
}
