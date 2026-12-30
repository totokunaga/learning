import { gaussian, linspace, mean, rng, variance } from "../../../lib/math";

/** The same small program, correct or with one line wrong. */
export type Bug = "none" | "zeroGrad" | "shape" | "rate" | "evalMode";

export type Frame = {
  readonly step: number;
  /** The loss that the program prints on the held-out points. */
  readonly printed: number;
  /** What the model answers at each of `GRID`. */
  readonly answers: readonly number[];
};

export const STEPS = 600;
export const EVERY = 10;
export const GRID = linspace(-3, 3, 61);
export const wave = (x: number) => Math.sin(1.5 * x);

const HIDDEN = 24;
const BATCH = 16;
const DROP = 0.1;
const RATE = 0.05;
const RATE_TOO_HIGH = 1;

type Pair = readonly [x: number, y: number];
const noisy = (seed: number, n: number): readonly Pair[] => {
  const random = rng(seed);
  return linspace(-3, 3, n).map((x) => [x, wave(x) + 0.1 * gaussian(random)] as const);
};
export const TRAIN = noisy(1, 64);
export const HELD_OUT = noisy(2, 40);

/** One hidden layer with tanh and dropout. `w` holds input weights, biases, output weights, and one last bias. */
function build(random: () => number): Float64Array {
  const w = new Float64Array(3 * HIDDEN + 1);
  for (let j = 0; j < HIDDEN; j++) {
    w[j] = gaussian(random) * 1.2;
    w[HIDDEN + j] = gaussian(random) * 1.2;
    w[2 * HIDDEN + j] = gaussian(random) / Math.sqrt(HIDDEN);
  }
  return w;
}

/** In train mode, some hidden values become 0 and the rest grow by 1 / (1 - p), as `nn.Dropout` does. */
const mask = (random: () => number, training: boolean) => Array.from({ length: HIDDEN }, () => (!training ? 1 : random() < DROP ? 0 : 1 / (1 - DROP)));

function answer(w: Float64Array, x: number, keep: readonly number[]) {
  const h = keep.map((k, j) => k * Math.tanh(w[j]! * x + w[HIDDEN + j]!));
  return { h, out: h.reduce((s, v, j) => s + v * w[2 * HIDDEN + j]!, w[3 * HIDDEN]!) };
}

/** Mean squared error. With shapes (N, 1) and (N,), broadcasting compares every answer with every target. */
const mse = (answers: readonly number[], targets: readonly number[], broadcast: boolean) =>
  broadcast ? mean(answers.map((a) => (a - mean(targets)) ** 2)) + variance(targets) : mean(answers.map((a, i) => (a - targets[i]!) ** 2));

/** PyTorch stores 32-bit numbers. What does not fit turns into inf and then into nan. */
const asFloat32 = (v: number) => (Number.isFinite(Math.fround(v)) ? v : NaN);

export function run(bug: Bug, seed = 1): readonly Frame[] {
  const random = rng(seed);
  // Testing draws from its own stream, so every bug trains on the same batches.
  const testing = rng(seed + 100);
  const w = build(random);
  const grad = new Float64Array(w.length);
  const rate = bug === "rate" ? RATE_TOO_HIGH : RATE;

  const look = (step: number): Frame => {
    const training = bug === "evalMode";
    const targets = HELD_OUT.map((p) => p[1]);
    const answers = HELD_OUT.map((p) => answer(w, p[0], mask(testing, training)).out);
    return {
      step,
      printed: asFloat32(mse(answers, targets, bug === "shape")),
      answers: GRID.map((x) => answer(w, x, mask(testing, training)).out),
    };
  };

  const frames = [look(0)];
  for (let step = 1; step <= STEPS; step++) {
    const batch = Array.from({ length: BATCH }, () => TRAIN[Math.floor(random() * TRAIN.length)]!);
    const middle = mean(batch.map((p) => p[1]));
    if (bug !== "zeroGrad") grad.fill(0);
    for (const [x, y] of batch) {
      const keep = mask(random, true);
      const { h, out } = answer(w, x, keep);
      const d = (2 * (out - (bug === "shape" ? middle : y))) / BATCH;
      for (let j = 0; j < HIDDEN; j++) {
        const back = d * w[2 * HIDDEN + j]! * keep[j]! * (1 - Math.tanh(w[j]! * x + w[HIDDEN + j]!) ** 2);
        grad[j]! += back * x;
        grad[HIDDEN + j]! += back;
        grad[2 * HIDDEN + j]! += d * h[j]!;
      }
      grad[3 * HIDDEN]! += d;
    }
    for (let i = 0; i < w.length; i++) w[i]! -= rate * grad[i]!;
    if (step % EVERY === 0) frames.push(look(step));
  }
  return frames;
}
