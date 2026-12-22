/** The fraction of time a system works, from 0 to 1. 0.999 is "three nines". */
export type Availability = number;

const DAY = 24 * 60 * 60;

/** Seconds in each period. A year is 365 days, the convention SLA tables use. */
export const PERIOD_SECONDS = {
  day: DAY,
  week: 7 * DAY,
  month: (365 * DAY) / 12,
  year: 365 * DAY,
} as const;

export type Period = keyof typeof PERIOD_SECONDS;

export function downtimeSeconds(a: Availability, period: Period): number {
  return (1 - a) * PERIOD_SECONDS[period];
}

/** 0.9 → 1, 0.999 → 3, 0.9995 → 3.3. */
export function nines(a: Availability): number {
  return a >= 1 ? Infinity : -Math.log10(1 - a);
}

/** Every part must work, so the chances multiply. */
export function series(parts: readonly Availability[]): Availability {
  return parts.reduce((acc, a) => acc * a, 1);
}

/** Any one part is enough, so the system fails only when all parts fail at once. Assumes independent failures. */
export function parallel(parts: readonly Availability[]): Availability {
  return 1 - parts.reduce((acc, a) => acc * (1 - a), 1);
}

/** Mean time between failures and mean time to repair, in the same unit. */
export function fromRepair(mtbf: number, mttr: number): Availability {
  return mtbf / (mtbf + mttr);
}

export type DurationUnit = "s" | "min" | "h" | "d";

export type Duration = { value: number; unit: DurationUnit };

/** Picks the largest unit that keeps the value at 1 or more. */
export function toDuration(seconds: number): Duration {
  if (seconds >= DAY) return { value: seconds / DAY, unit: "d" };
  if (seconds >= 3600) return { value: seconds / 3600, unit: "h" };
  if (seconds >= 60) return { value: seconds / 60, unit: "min" };
  return { value: seconds, unit: "s" };
}
