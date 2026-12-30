import { dot, gaussian, matmul, mean, norm, range, rng, softmax, type Mat } from "../../../lib/math";

export type Attended = { scores: number[][]; scaled: number[][]; masked: number[][]; weights: number[][]; out: number[][] };
/** softmax(QKᵀ / √d)V, with every step kept. With `causal`, a row may only look at itself and earlier columns. */
export function attend(q: Mat, k: Mat, v: Mat, { causal = false, scale = true } = {}): Attended {
  const scores = q.map((a) => k.map((b) => dot(a, b)));
  const root = scale ? Math.sqrt(k[0]!.length) : 1;
  const scaled = scores.map((row) => row.map((s) => s / root));
  const masked = scaled.map((row, i) => row.map((s, j) => (causal && j > i ? -Infinity : s)));
  const weights = masked.map((row) => softmax(row));
  return { scores, scaled, masked, weights, out: matmul(weights, v) };
}

/** What `count` random keys of size `d` do to softmax. Every number in the query and the keys has mean 0 and variance 1. */
export function randomAttention(d: number, count: number, seed: number) {
  const rand = rng(seed);
  const draw = () => range(d).map(() => gaussian(rand));
  const q = draw();
  const scores = range(count).map(() => dot(q, draw()));
  return { scores, plain: softmax(scores), scaled: softmax(scores.map((s) => s / Math.sqrt(d))) };
}
/** How far the weights can still move when the scores move a little, from 0 (stuck) to 1 - 1/n (even weights). */
export const freedom = (p: readonly number[]) => p.reduce((s, x) => s + x * (1 - x), 0);

export type Averages = { spread: number; top: { plain: number; scaled: number }; free: { plain: number; scaled: number } };
export function averages(d: number, count: number, draws = 200): Averages {
  const all = range(draws).map((i) => randomAttention(d, count, 1000 + i));
  const scores = all.flatMap((a) => a.scores);
  const of = (f: (p: readonly number[]) => number) => ({ plain: mean(all.map((a) => f(a.plain))), scaled: mean(all.map((a) => f(a.scaled))) });
  return { spread: norm(scores) / Math.sqrt(scores.length), top: of((p) => Math.max(...p)), free: of(freedom) };
}
