/**
 * Fitting a scaling law to a few measured runs and extending it to larger ones. Points are [scale, loss] pairs, where the
 * scale is a parameter count or a number of training examples.
 */
export type XY = readonly [number, number];

/** A pure power law, L = a · x^(−alpha). It is a straight line on log-log axes. */
export type Line = { kind: "line"; a: number; alpha: number };
/** A power law above a floor, L = E + A · x^(−alpha). The floor E is the irreducible loss. */
export type Floor = { kind: "floor"; E: number; A: number; alpha: number };
export type Fit = Line | Floor;

/** Least squares for y = b0 + b1 · x. */
function linear(xs: readonly number[], ys: readonly number[]): { b0: number; b1: number } {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
  }
  const b1 = sxx === 0 ? 0 : sxy / sxx;
  return { b0: my - b1 * mx, b1 };
}

/** The straight line through the points on log-log axes. */
export function fitLine(points: readonly XY[]): Line {
  const { b0, b1 } = linear(
    points.map(([x]) => Math.log(x)),
    points.map(([, y]) => Math.log(y)),
  );
  return { kind: "line", a: Math.exp(b0), alpha: -b1 };
}

export const predict = (f: Fit, x: number) => (f.kind === "line" ? f.a * x ** -f.alpha : f.E + f.A * x ** -f.alpha);

const misfit = (f: Fit, points: readonly XY[]) => points.reduce((s, [x, y]) => s + (Math.log(predict(f, x)) - Math.log(y)) ** 2, 0);

/**
 * A power law above a floor. For each trial floor E below the lowest loss, the rest is a straight line through
 * log(L − E), and the floor whose curve misses the points least wins. With few points, many floors fit almost equally
 * well, which is why the page warns that this fit is fragile.
 */
export function fitFloor(points: readonly XY[]): Floor {
  const low = Math.min(...points.map(([, y]) => y));
  let best: Floor = { kind: "floor", E: 0, ...lineOver(points, 0) };
  let bestMiss = misfit(best, points);
  for (let i = 1; i < 400; i++) {
    const E = (low * i) / 400;
    const f: Floor = { kind: "floor", E, ...lineOver(points, E) };
    const miss = misfit(f, points);
    if (miss < bestMiss) {
      best = f;
      bestMiss = miss;
    }
  }
  return best;
}

function lineOver(points: readonly XY[], E: number): { A: number; alpha: number } {
  const l = fitLine(points.map(([x, y]) => [x, y - E] as const));
  return { A: l.a, alpha: l.alpha };
}
