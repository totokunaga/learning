import { gaussian, mean, range, rng, sum, variance } from "../../../lib/math";

export type Bell = { mean: number; sd: number };

/** Where the samples really come from. The student never sees this until they ask. */
export const SOURCE: Bell = { mean: 5, sd: 1.4 };
export const COUNT = 8;
export const SD_RANGE = [0.7, 3] as const;

export const density = (x: number, { mean: m, sd }: Bell) => Math.exp(-((x - m) ** 2) / (2 * sd ** 2)) / (sd * Math.sqrt(2 * Math.PI));
export const peak = (sd: number) => density(0, { mean: 0, sd });
/** The width of the bell whose top is at this height. */
export const sdForPeak = (height: number) => peak(1) / height;

/** Bus delays in minutes, rounded to 0.1. */
export function delays(seed: number): number[] {
  const rand = rng(seed);
  return range(COUNT)
    .map(() => Math.round(Math.min(9.6, Math.max(0.4, SOURCE.mean + SOURCE.sd * gaussian(rand))) * 10) / 10)
    .sort((a, b) => a - b);
}

export const logLikelihood = (data: readonly number[], b: Bell) => sum(data.map((x) => Math.log(density(x, b))));

/** The most likely bell has a formula: the mean of the data, and its own standard deviation. */
export const best = (data: readonly number[]): Bell => ({ mean: mean(data), sd: Math.sqrt(variance(data)) });
