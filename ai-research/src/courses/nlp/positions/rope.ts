import { dot, range, sum } from "../../../lib/math";

/** How far each pair of numbers turns per step, in radians. The first pair is the fastest. */
export const speeds = (size: number, base: number) => range(size / 2).map((i) => base ** ((-2 * i) / size));
/** Four pairs, and a base of 100 in place of the usual 10,000, so that a short text already turns every dial. */
export const DIALS = speeds(8, 100);

/** Turns each pair of numbers in `v` by its speed times the position. */
export function rotate(v: readonly number[], position: number, rate: readonly number[]): number[] {
  return rate.flatMap((s, i) => {
    const [x, y, a] = [v[2 * i]!, v[2 * i + 1]!, s * position];
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  });
}
/** The fixed vector of a position, made of a sine and a cosine for each speed. */
export const wave = (position: number, rate: readonly number[]) => rate.flatMap((s) => [Math.sin(s * position), Math.cos(s * position)]);

/** The content of both words in the demo. They are equal, so only the positions make a difference. */
export const CONTENT = [0.6, 0.8, -0.8, 0.6, 1, 0, 0.6, -0.8];
export const turnedScore = (p: number, q: number) => dot(rotate(CONTENT, p, DIALS), rotate(CONTENT, q, DIALS));
export const addedScore = (p: number, q: number) => {
  const at = (n: number) => wave(n, DIALS).map((x, i) => x + CONTENT[i]!);
  return dot(at(p), at(q));
};

/** The largest angle a dial shows between two tokens of a text with `length` tokens. */
export const reach = (rate: number, length: number, squeeze = 1) => rate * squeeze * (length - 1);
/** The share of all pairs of tokens in a text of `length` that are further apart than any pair in training. */
export function unseen(length: number, trained: number): number {
  const pairs = (from: number) => sum(range(length).map((d) => (d >= from ? length - d : 0)));
  return length <= trained ? 0 : pairs(trained) / pairs(0);
}
