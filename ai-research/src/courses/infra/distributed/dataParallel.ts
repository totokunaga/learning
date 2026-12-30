import { gaussian, linspace, range, rng } from "../../../lib/math";

/**
 * Data-parallel training of a line y = w·x + b on toy data, with one copy of the model per worker. Each worker reads
 * its own shard. To make drift easy to see, a shard here is one stretch of x, not a random sample.
 */

export type Point = { x: number; y: number };
export type Weights = { w: number; b: number };

/** The points follow a curve, so the best line for one stretch of x differs from the best line for all of it. */
export const DATA: readonly Point[] = (() => {
  const rand = rng(7);
  return linspace(-2, 2, 48).map((x) => ({ x, y: 0.6 * x + 0.25 * x * x + 0.15 * gaussian(rand) }));
})();

export const PER_WORKER = 4;
export const STEPS = 30;
export const LEARNING_RATE = 0.2;

/** Indices of the points in each worker's shard, in the shuffled order the worker reads them. */
export function shards(workers: number): number[][] {
  const size = DATA.length / workers;
  return range(workers).map((k) => {
    const rand = rng(100 + k);
    const order = range(size).map((i) => k * size + i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return order;
  });
}

/** The points worker k reads at step t: the next PER_WORKER points of its shard, wrapping around. */
export function batchAt(shard: readonly number[], t: number): number[] {
  return range(PER_WORKER).map((i) => shard[(t * PER_WORKER + i) % shard.length]!);
}

/** The gradient of the mean squared error over the given points. */
export function gradient(p: Weights, idx: readonly number[]): Weights {
  let gw = 0;
  let gb = 0;
  for (const i of idx) {
    const { x, y } = DATA[i]!;
    const err = p.w * x + p.b - y;
    gw += (2 * err * x) / idx.length;
    gb += (2 * err) / idx.length;
  }
  return { w: gw, b: gb };
}

export type Frame = {
  /** Each worker's weights after this many steps. */
  weights: readonly Weights[];
  /** The points each worker reads in the next step. */
  batches: readonly (readonly number[])[];
};

export const globalBatch = (workers: number) => workers * PER_WORKER;

/**
 * Trains `workers` copies for STEPS steps. With `allReduce`, the copies average their gradients before every update,
 * so all of them take the same step. Without it, each copy steps with its own gradient.
 */
export function train(workers: number, allReduce: boolean): Frame[] {
  const parts = shards(workers);
  let weights: Weights[] = range(workers).map(() => ({ w: 0, b: 0 }));
  const frames: Frame[] = [];
  for (let t = 0; t <= STEPS; t++) {
    const batches = parts.map((s) => batchAt(s, t));
    frames.push({ weights, batches });
    const grads = batches.map((idx, k) => gradient(weights[k]!, idx));
    const mean: Weights = { w: grads.reduce((s, g) => s + g.w, 0) / workers, b: grads.reduce((s, g) => s + g.b, 0) / workers };
    weights = weights.map((p, k) => {
      const g = allReduce ? mean : grads[k]!;
      return { w: p.w - LEARNING_RATE * g.w, b: p.b - LEARNING_RATE * g.b };
    });
  }
  return frames;
}

/** The largest difference between any two copies, in slope and in intercept. */
export function spread(weights: readonly Weights[]): Weights {
  const ws = weights.map((p) => p.w);
  const bs = weights.map((p) => p.b);
  return { w: Math.max(...ws) - Math.min(...ws), b: Math.max(...bs) - Math.min(...bs) };
}
