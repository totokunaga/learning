import { dot, gaussian, linspace, mean, range, rng } from "../../../lib/math";
import type { Point } from "../../../components/viz";
import { leastSquares } from "../shared/linear";

/** The true rule, which a real learner never sees. */
export const truth = (x: number) => Math.sin(2 * Math.PI * x) * 0.9 + 0.25 * x;
export const EXAMPLES = 12;
const NOISE = 0.25;

/** Twelve noisy examples. Each comes from its own twelfth of the range, so no training set leaves a big hole. */
export const drawSet = (rand: () => number): Point[] =>
  range(EXAMPLES).map((i) => {
    const x = (i + rand()) / EXAMPLES;
    return [x, truth(x) + NOISE * gaussian(rand)];
  });

/** Waves with 0, 1, 2, ... half turns. Fast waves are scaled down, so they cost more weight to use. */
const waves = (x: number, p: number) => range(p).map((k) => Math.cos(Math.PI * k * x) / (k + 1));

export type Fit = readonly number[];
/** Least squares with `p` parameters. When many curves hit every point, it takes the one with the smallest weights. */
export const fit = (set: readonly Point[], p: number): Fit => leastSquares(set.map(([x]) => waves(x, p)), set.map(([, y]) => y));
export const valueOf = (w: Fit, x: number) => dot(w, waves(x, w.length));

/** The numbers of parameters the slider offers. */
export const SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 34, 40, 50, 60, 80, 100] as const;

const GRID = linspace(0.02, 0.98, 49);
export type Errors = { train: number; test: number; bias: number; variance: number };

/**
 * Averages over `sets` training sets. `bias` is the squared gap between the average fit and the truth, and `variance`
 * is how far the single fits scatter around their average. The two add up to `test`, measured without noise.
 */
export function errorsAt(p: number, sets = 200): Errors {
  const rand = rng(99);
  const runs = range(sets).map(() => {
    const set = drawSet(rand);
    const w = fit(set, p);
    return { train: mean(set.map(([x, y]) => (valueOf(w, x) - y) ** 2)), curve: GRID.map((x) => valueOf(w, x)) };
  });
  const average = GRID.map((_, i) => mean(runs.map((r) => r.curve[i]!)));
  const bias = mean(average.map((v, i) => (v - truth(GRID[i]!)) ** 2));
  const variance = mean(GRID.map((_, i) => mean(runs.map((r) => (r.curve[i]! - average[i]!) ** 2))));
  return { train: mean(runs.map((r) => r.train)), test: bias + variance, bias, variance };
}
