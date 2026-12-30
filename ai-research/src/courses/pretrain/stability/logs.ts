import { gaussian, rng } from "../../../lib/math";

/**
 * Five made-up training logs, each showing one way a large run goes wrong. The curves are drawn from formulas, not
 * measured, so the page says they are made up. Each log has the three charts an engineer watches: the training and
 * validation loss, the gradient norm, and the largest activation in the network.
 */
export type Kind = "spike" | "diverge" | "overfit" | "slow" | "overflow";
export const KINDS: readonly Kind[] = ["spike", "diverge", "overfit", "slow", "overflow"];
type XY = readonly [number, number];
export type Log = {
  kind: Kind;
  loss: readonly XY[];
  val: readonly XY[];
  norm: readonly XY[];
  activation: readonly XY[];
  /** The step at which the loss became NaN, or null. The curves stop just before it. */
  nanAt: number | null;
};

export const STEPS = 10_000;
const EVERY = 50;
const VAL_EVERY = 500;
/** The largest number fp16 can hold. */
export const FP16_MAX = 65_504;

const base = (s: number) => 2.2 + 2.9 / (1 + s / 300) ** 0.55;
const baseNorm = (s: number) => 0.25 + 1.2 * Math.exp(-s / 400);
const baseActivation = (s: number) => 300 + 900 * (s / STEPS);
const bump = (s: number, at: number, size: number, width: number) => (s < at ? 0 : size * Math.exp(-(s - at) / width));

type Shape = {
  loss: (s: number) => number;
  val?: (s: number) => number;
  norm: (s: number) => number;
  activation: (s: number) => number;
  nanAt: number | null;
};

const SHAPES: Record<Kind, Shape> = {
  spike: {
    loss: (s) => base(s) + bump(s, 6200, 1.4, 120),
    norm: (s) => baseNorm(s) * (1 + bump(s, 6150, 9, 100)),
    activation: (s) => baseActivation(s) * (1 + bump(s, 6150, 2, 150)),
    nanAt: null,
  },
  diverge: {
    loss: (s) => base(s) + (s < 5800 ? 0 : 0.15 * (Math.exp((s - 5800) / 250) - 1)),
    norm: (s) => baseNorm(s) * (s < 5000 ? 1 : Math.exp((s - 5000) / 400)),
    activation: (s) => baseActivation(s) * (s < 5000 ? 1 : Math.exp((s - 5000) / 700)),
    nanAt: 6650,
  },
  overfit: {
    loss: (s) => base(s) - 0.35 * Math.max(0, (s - 4000) / 6000),
    val: (s) => base(s) + 0.6 * Math.max(0, (s - 4000) / 6000) ** 1.3,
    norm: baseNorm,
    activation: baseActivation,
    nanAt: null,
  },
  slow: {
    loss: (s) => 2.2 + 2.9 / (1 + s / 30_000) ** 0.55,
    norm: (s) => 1.1 + 0.3 * Math.exp(-s / 3000),
    activation: (s) => 300 + 60 * (s / STEPS),
    nanAt: null,
  },
  overflow: {
    loss: base,
    norm: baseNorm,
    activation: (s) => (s < 3000 ? baseActivation(s) : baseActivation(3000) * Math.exp(((s - 3000) / 4300) * Math.log(FP16_MAX / baseActivation(3000)))),
    nanAt: 7350,
  },
};

/** One log. The noise has a fixed seed per kind, so the charts never change. */
export function logOf(kind: Kind): Log {
  const shape = SHAPES[kind];
  const rand = rng(KINDS.indexOf(kind) * 31 + 7);
  const end = shape.nanAt ?? STEPS + 1;
  const loss: XY[] = [];
  const norm: XY[] = [];
  const activation: XY[] = [];
  const val: XY[] = [];
  for (let s = 0; s <= STEPS && s < end; s += EVERY) {
    loss.push([s, shape.loss(s) + 0.03 * gaussian(rand)]);
    norm.push([s, shape.norm(s) * (1 + 0.08 * gaussian(rand))]);
    activation.push([s, shape.activation(s) * (1 + 0.04 * gaussian(rand))]);
    if (s % VAL_EVERY === 0 && s > 0) val.push([s, (shape.val ?? shape.loss)(s) + 0.02]);
  }
  return { kind, loss, val, norm, activation, nanAt: shape.nanAt };
}

/** The order in which the page shows the logs, as runs A to E, so that the list of answers gives nothing away. */
export const ORDER: readonly Kind[] = ["spike", "overfit", "diverge", "overflow", "slow"];
export const LOGS: readonly Log[] = ORDER.map(logOf);
