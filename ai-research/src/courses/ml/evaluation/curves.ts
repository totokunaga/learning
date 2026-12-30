import { clamp, dot, gaussian, mean, range, rng } from "../../../lib/math";
import type { Point } from "../../../components/viz";
import { leastSquares } from "../shared/linear";

const POINTS = 20;
export const FOLDS = 5;
export const TOP_DEGREE = 12;
const NOISE = 0.25;

/** Made up. The page never draws this rule, because in real work nobody knows it. */
const truth = (x: number) => Math.sin(2.2 * Math.PI * x + 0.4) * 0.8 + 0.6 * x;

type Example = { at: Point; fold: number };
/** The seed was picked so that every fold shows the point of the page. Most seeds show it for some folds only. */
const { examples, unseen } = (() => {
  const rand = rng(3110);
  const noisy = (x: number): Point => [x, truth(x) + NOISE * gaussian(rand)];
  const at = range(POINTS).map((i) => noisy((i + rand()) / POINTS));
  // Every five neighbors get the five folds in a random order, so no fold loses a whole region.
  const fold = range(POINTS / FOLDS).flatMap(() => {
    const order = range(FOLDS);
    for (let j = FOLDS - 1; j > 0; j--) {
      const k = Math.floor(rand() * (j + 1));
      [order[j], order[k]] = [order[k]!, order[j]!];
    }
    return order;
  });
  return { examples: at.map((p, i): Example => ({ at: p, fold: fold[i]! })), unseen: range(200).map(() => noisy(rand())) };
})();
export const EXAMPLES = examples;
/** The test set. Only `testError` and the drawing of the opened test set may read it. */
export const UNSEEN = unseen;

/** Powers of x up to `degree`, mixed into Chebyshev polynomials so that the arithmetic stays exact enough. */
const powers = (x: number, degree: number) => range(degree + 1).map((k) => Math.cos(k * Math.acos(clamp(2 * x - 1, -1, 1))));

type Curve = readonly number[];
/** The polynomial with the smallest squared error on `points`, plus `lambda` times its squared weights. */
const fit = (points: readonly Point[], degree: number, lambda: number): Curve =>
  leastSquares(points.map(([x]) => powers(x, degree)), points.map(([, y]) => y), lambda || 1e-9);
export const valueOf = (c: Curve, x: number) => dot(c, powers(x, c.length - 1));
/** The square root of the average squared error, so it has the same unit as y. */
const typicalMiss = (c: Curve, points: readonly Point[]) => Math.sqrt(mean(points.map(([x, y]) => (valueOf(c, x) - y) ** 2)));

type Held = number | "all";
type Result = { curves: readonly { fold: number; curve: Curve }[]; train: number; validation: number };

/** Fits without the held-out fifth and scores on it. With `"all"`, every fifth takes its turn, and the errors are averaged. */
export function evaluate(degree: number, lambda: number, held: Held): Result {
  const runs = (held === "all" ? range(FOLDS) : [held]).map((fold) => {
    const [kept, out] = [EXAMPLES.filter((e) => e.fold !== fold), EXAMPLES.filter((e) => e.fold === fold)].map((s) => s.map((e) => e.at)) as [Point[], Point[]];
    const curve = fit(kept, degree, lambda);
    return { fold, curve, train: typicalMiss(curve, kept), validation: typicalMiss(curve, out) };
  });
  return { curves: runs, train: mean(runs.map((r) => r.train)), validation: mean(runs.map((r) => r.validation)) };
}

/** Trains on all twenty points with the chosen settings, then scores on the test set. */
export const testError = (degree: number, lambda: number) => typicalMiss(fit(EXAMPLES.map((e) => e.at), degree, lambda), UNSEEN);

type Verdict = "simple" | "good" | "lucky" | "unlucky" | "wild";
/**
 * The lowest validation error of any degree when all five fifths take their turn. One fifth alone is not the yardstick,
 * because a lucky degree on it would make every honest fit there look wild.
 */
const LOWEST = Math.min(...range(TOP_DEGREE + 1).map((d) => evaluate(d, 0, "all").validation));
/**
 * Five fifths in turn decide whether a setting is `simple`, `good`, or `wild`, where `wild` is a validation error well
 * above that lowest one. One fifth alone gets the same verdict when its own error agrees. When it does not, it is
 * `lucky`, a low error on a setting the five fifths call wild, or `unlucky`, a high error on a setting they call good.
 */
export function verdict(degree: number, lambda: number, held: Held): Verdict {
  const all = evaluate(degree, lambda, "all");
  const overall = all.train > 0.3 ? "simple" : all.validation > 1.25 * LOWEST ? "wild" : "good";
  if (held === "all" || overall === "simple") return overall;
  const high = evaluate(degree, lambda, held).validation > 1.25 * LOWEST;
  if (overall === "good") return high ? "unlucky" : "good";
  return high ? "wild" : "lucky";
}
