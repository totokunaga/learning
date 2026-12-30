/** Small numeric helpers that demos share. Everything here is pure, and random numbers come from a seed. */

export const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);
export const mean = (v: readonly number[]) => sum(v) / v.length;
/** The average squared distance from the mean, dividing by n. */
export const variance = (v: readonly number[]) => {
  const m = mean(v);
  return mean(v.map((x) => (x - m) ** 2));
};
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** `n` evenly spaced numbers, including both ends. */
export const linspace = (a: number, b: number, n: number) => range(n).map((i) => lerp(a, b, i / (n - 1)));

export const dot = (a: readonly number[], b: readonly number[]) => sum(a.map((x, i) => x * b[i]!));
export const norm = (v: readonly number[]) => Math.sqrt(dot(v, v));
export type Mat = readonly (readonly number[])[];
export const transpose = (m: Mat): number[][] => m[0]!.map((_, c) => m.map((r) => r[c]!));
export const matmul = (a: Mat, b: Mat): number[][] => {
  const cols = transpose(b);
  return a.map((row) => cols.map((col) => dot(row, col)));
};

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const relu = (x: number) => Math.max(0, x);
/** Turns any scores into probabilities. A higher `temperature` makes them more even. */
export const softmax = (scores: readonly number[], temperature = 1): number[] => {
  const max = Math.max(...scores);
  const e = scores.map((s) => Math.exp((s - max) / temperature));
  const z = sum(e);
  return e.map((x) => x / z);
};

/** A seeded random number source (mulberry32). The same seed always gives the same numbers from 0 up to 1. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** One draw from the bell curve with mean 0 and standard deviation 1. */
export const gaussian = (rand: () => number) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
/** Picks an index with the given probabilities. */
export const sampleIndex = (probs: readonly number[], rand: () => number) => {
  let u = rand() * sum(probs);
  for (let i = 0; i < probs.length; i++) if ((u -= probs[i]!) < 0) return i;
  return probs.length - 1;
};
