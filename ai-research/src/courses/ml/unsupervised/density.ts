import { gaussian, linspace, mean, range } from "../../../lib/math";
import { OLD_FAITHFUL } from "../shared/oldFaithful";

/** Minutes between eruptions, for every 11th eruption of the 272. */
export const WAITS: readonly number[] = OLD_FAITHFUL.filter((_, i) => i % 11 === 0).map((p) => p[1]);

export const DOMAIN = [30, 100] as const;

/** A bump of area 1 around `at`. */
export const bump = (x: number, at: number, width: number) => Math.exp(-0.5 * ((x - at) / width) ** 2) / (width * Math.sqrt(2 * Math.PI));
/** The average of all bumps, so its area is 1 too. */
export const density = (x: number, width: number) => mean(WAITS.map((w) => bump(x, w, width)));

const curve = (width: number) => linspace(DOMAIN[0], DOMAIN[1], 701).map((x) => density(x, width));
/** Where the curve has a peak, as indices into `curve`. */
const tops = (v: readonly number[]) => v.flatMap((y, i) => (i > 0 && i < v.length - 1 && y > v[i - 1]! && y >= v[i + 1]! ? [i] : []));

export const peaks = (width: number) => tops(curve(width)).length;

/**
 * How deep the gap between the first two peaks is: the lowest point between them as a share of the lower peak.
 * Near 0 is a deep gap and near 1 almost none. With fewer than two peaks there is no gap, so it is 1.
 */
export function dip(width: number): number {
  const v = curve(width);
  const [a, b] = tops(v);
  if (a === undefined || b === undefined) return 1;
  return Math.min(...v.slice(a, b + 1)) / Math.min(v[a]!, v[b]!);
}

/** What the curve looks like: chasing single points, the geyser's two peaks, two peaks with the gap filling in, or one peak. */
export type Shape = "spiky" | "two" | "filling" | "one";
export function shape(width: number): Shape {
  const n = peaks(width);
  return n > 2 ? "spiky" : n === 1 ? "one" : dip(width) < 0.4 ? "two" : "filling";
}

/** New values from the model: pick one observation at random, then move away from it by a random amount. */
export const draw = (n: number, width: number, rand: () => number) => range(n).map(() => WAITS[Math.floor(rand() * WAITS.length)]! + width * gaussian(rand));
