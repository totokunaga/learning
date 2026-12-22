import type { Availability } from "../shared/availability";

export type HourState = "up" | "down";

/** One day of a service, hour by hour. Always 24 entries, index 0 is midnight to 1 am. */
export type Day = readonly HourState[];

export const HOURS = 24;

/** Shoppers per hour in a made-up online shop: quiet at night, busiest in the evening. */
export const VISITS_PER_HOUR: readonly number[] = [
  3, 2, 1, 1, 1, 2, 4, 7, 9, 10, 10, 11, 13, 11, 10, 10, 11, 13, 16, 19, 21, 18, 12, 6,
];

/** One shopper opening the site. `at` is hours since midnight, 0 ≤ at < 24. */
export type Visit = { readonly id: number; readonly at: number };

export type Outcome = { readonly visit: Visit; readonly served: boolean };

export function dayWith(down: readonly number[]): Day {
  return Array.from({ length: HOURS }, (_, h) => (down.includes(h) ? "down" : "up"));
}

export function toggle(day: Day, hour: number): Day {
  return day.map((s, h) => (h === hour ? (s === "up" ? "down" : "up") : s));
}

/** Spreads each hour's shoppers evenly across that hour. */
export function visits(perHour: readonly number[]): readonly Visit[] {
  let id = 0;
  return perHour.flatMap((n, h) => Array.from({ length: n }, (_, k) => ({ id: id++, at: h + (k + 0.5) / n })));
}

/** A shopper is served only if the site is up during the hour they arrive. */
export function outcomes(day: Day, visits: readonly Visit[]): readonly Outcome[] {
  return visits.map((visit) => ({ visit, served: day[Math.floor(visit.at)] === "up" }));
}

export const upHours = (day: Day) => day.filter((s) => s === "up").length;

/** Time-based availability: hours up ÷ hours in the day. */
export const uptime = (day: Day): Availability => upHours(day) / day.length;

/** Request-based availability: shoppers served ÷ shoppers who came. */
export function servedShare(results: readonly Outcome[]): Availability {
  return results.length === 0 ? 1 : results.filter((o) => o.served).length / results.length;
}
