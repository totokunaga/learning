import { gaussian, linspace, mean, range } from "../../../lib/math";
import { OLD_FAITHFUL } from "../shared/oldFaithful";

/** Minutes between eruptions, for every 11th eruption of the 272. */
export const WAITS: readonly number[] = OLD_FAITHFUL.filter((_, i) => i % 11 === 0).map((p) => p[1]);

export const DOMAIN = [30, 100] as const;

/** A bump of area 1 around `at`. */
export const bump = (x: number, at: number, width: number) => Math.exp(-0.5 * ((x - at) / width) ** 2) / (width * Math.sqrt(2 * Math.PI));
/** The average of all bumps, so its area is 1 too. */
export const density = (x: number, width: number) => mean(WAITS.map((w) => bump(x, w, width)));

export function peaks(width: number): number {
  const v = linspace(DOMAIN[0], DOMAIN[1], 701).map((x) => density(x, width));
  return v.filter((y, i) => i > 0 && i < v.length - 1 && y > v[i - 1]! && y >= v[i + 1]!).length;
}

/** New values from the model: pick one observation at random, then move away from it by a random amount. */
export const draw = (n: number, width: number, rand: () => number) => range(n).map(() => WAITS[Math.floor(rand() * WAITS.length)]! + width * gaussian(rand));
