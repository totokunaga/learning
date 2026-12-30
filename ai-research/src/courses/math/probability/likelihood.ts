import { gaussian, mean, range, rng, sum, variance } from "../../../lib/math";

export type Bell = { mean: number; sd: number };

/** Where the samples really come from. The student never sees this until they ask. */
export const SOURCE: Bell = { mean: 5, sd: 1.4 };
const COUNT = 8;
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

export type Advice = "best" | "close" | "move-right" | "move-left" | "narrow" | "wide";
/**
 * What the student should change next. The mean comes first while moving it alone, at this width, would still raise the
 * log-likelihood by 0.3 or more. The width is judged against the best width for the current mean, which is wider than
 * the best width overall when the mean is off.
 */
export function advise(data: readonly number[], bell: Bell): Advice {
  const top = best(data);
  const score = logLikelihood(data, bell);
  const gap = logLikelihood(data, top) - score;
  if (gap < 0.02) return "best";
  if (gap < 0.3) return "close";
  if (logLikelihood(data, { mean: top.mean, sd: bell.sd }) - score >= 0.3) return bell.mean < top.mean ? "move-right" : "move-left";
  return bell.sd < Math.hypot(top.sd, bell.mean - top.mean) ? "narrow" : "wide";
}
