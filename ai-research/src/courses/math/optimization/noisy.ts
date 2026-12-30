import { gaussian, mean, range, rng } from "../../../lib/math";

/** A line y = a x + b. The two numbers are the parameters. */
export type Line = readonly [a: number, b: number];
export type Example = readonly [x: number, y: number];

export const EXAMPLES: readonly Example[] = (() => {
  const rand = rng(21);
  return range(64).map(() => {
    const x = rand() * 2.4 - 0.6;
    return [x, 1.1 * x + 0.4 + 0.35 * gaussian(rand)] as const;
  });
})();

export const lossOf = ([a, b]: Line, data: readonly Example[] = EXAMPLES) => mean(data.map(([x, y]) => (a * x + b - y) ** 2));
export const gradientOf = ([a, b]: Line, data: readonly Example[]): Line => [mean(data.map(([x, y]) => 2 * (a * x + b - y) * x)), mean(data.map(([x, y]) => 2 * (a * x + b - y)))];

/** The line with the lowest loss, from the usual least-squares formula. */
export const BEST: Line = (() => {
  const [mx, my] = [mean(EXAMPLES.map((e) => e[0])), mean(EXAMPLES.map((e) => e[1]))];
  const a = mean(EXAMPLES.map(([x, y]) => (x - mx) * (y - my))) / mean(EXAMPLES.map(([x]) => (x - mx) ** 2));
  return [a, my - a * mx];
})();

export const BATCHES = [1, 8, 64] as const;
export type BatchSize = (typeof BATCHES)[number];
export const START: Line = [-0.9, 2.1];
export const RATE = 0.12;
/** Every run reads the data this many times, so all batch sizes do the same amount of work. */
export const PASSES = 2;

export type Move = {
  line: Line;
  loss: number;
  /** How many examples have been read so far. */
  read: number;
  /** The examples behind this step. Empty at the start. */
  batch: readonly number[];
};

function shuffled(rand: () => number): number[] {
  return EXAMPLES.map((_, i) => ({ i, key: rand() }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.i);
}

/** Stochastic gradient descent with batches drawn from a fresh shuffle on every pass. */
export function train(size: BatchSize, seed: number): Move[] {
  const rand = rng(seed);
  const moves: Move[] = [{ line: START, loss: lossOf(START), read: 0, batch: [] }];
  for (const _ of range(PASSES)) {
    const order = shuffled(rand);
    for (let i = 0; i < order.length; i += size) {
      const batch = order.slice(i, i + size);
      const { line, read } = moves.at(-1)!;
      const g = gradientOf(line, batch.map((k) => EXAMPLES[k]!));
      const next: Line = [line[0] - RATE * g[0], line[1] - RATE * g[1]];
      moves.push({ line: next, loss: lossOf(next), read: read + size, batch });
    }
  }
  return moves;
}
