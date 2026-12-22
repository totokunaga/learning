import { downtimeSeconds, PERIOD_SECONDS, type Availability } from "../shared/availability";

/** The ladder of promises, one nine at a time. */
export const RUNGS: readonly Availability[] = [0.9, 0.99, 0.999, 0.9999, 0.99999];

/** How many nines a rung has: 0.999 → 3. */
export const nineCount = (a: Availability) => Math.round(-Math.log10(1 - a));

export type Zoom = "year" | "day" | "hour";

/** Each zoom shows the first part of the year as a grid of equal cells. */
export const ZOOMS: Readonly<Record<Zoom, { readonly cells: number; readonly cellSeconds: number }>> = {
  year: { cells: 365, cellSeconds: PERIOD_SECONDS.day },
  day: { cells: 24, cellSeconds: 3600 },
  hour: { cells: 60, cellSeconds: 60 },
};

export const ZOOM_ORDER: readonly Zoom[] = ["year", "day", "hour"];

/**
 * How much of each cell is down, from 0 to 1, when the whole year's allowed downtime
 * is put together at the very start of the year.
 */
export function paint(a: Availability, zoom: Zoom): readonly number[] {
  const { cells, cellSeconds } = ZOOMS[zoom];
  const down = downtimeSeconds(a, "year");
  return Array.from({ length: cells }, (_, i) => Math.min(1, Math.max(0, (down - i * cellSeconds) / cellSeconds)));
}

/** The year's downtime measured in cells of this zoom, e.g. 3.65 days at 99%. */
export const downCells = (a: Availability, zoom: Zoom) => downtimeSeconds(a, "year") / ZOOMS[zoom].cellSeconds;

/** The first zoom at which the downtime covers at least `minCells` cells, so the eye can find it. */
export function zoomToSee(a: Availability, minCells = 1): Zoom {
  return ZOOM_ORDER.find((z) => downCells(a, z) >= minCells) ?? "hour";
}

/** The share of one day's allowed downtime used by `heldSeconds` of downtime. 1 or more breaks the promise. */
export const dayBudgetUsed = (a: Availability, heldSeconds: number) => heldSeconds / downtimeSeconds(a, "day");
