import { dayNumber, fromDayNumber, type IsoDate } from "./dates";

/** Events in date order. Events on the same day keep the order they were written in. */
export function sortByDate<E extends { date: IsoDate }>(events: readonly E[]): E[] {
  return events
    .map((e, i) => [e, dayNumber(e.date), i] as const)
    .sort((a, b) => a[1] - b[1] || a[2] - b[2])
    .map(([e]) => e);
}

/** A stretch of time in day numbers, drawn from left (`from`) to right (`to`). */
export type Span = { from: number; to: number };

/** The span from the first date to the last, padded by `pad` of its length on each side so that end dots are not cut. */
export function spanOf(dates: readonly IsoDate[], pad = 0.04): Span {
  const days = dates.map(dayNumber);
  const [lo, hi] = [Math.min(...days), Math.max(...days)];
  const margin = Math.max(1, (hi - lo) * pad);
  return { from: lo - margin, to: hi + margin };
}

/** Where a date falls on the span, from 0 at the left edge to 1 at the right. */
export const fractionOf = (span: Span, iso: IsoDate) => (dayNumber(iso) - span.from) / (span.to - span.from);

/** The index of the value nearest to `x`. The first wins a tie. */
export function nearest(xs: readonly number[], x: number): number {
  let best = 0;
  xs.forEach((v, i) => {
    if (Math.abs(v - x) < Math.abs(xs[best]! - x)) best = i;
  });
  return best;
}

/**
 * Stacks dots that would overlap: each dot goes in the lowest lane where it sits at least `gap`
 * from the last dot already there. `xs` must be sorted. Returns a lane per dot, 0 at the top.
 */
export function lanes(xs: readonly number[], gap: number, maxLanes = 3): number[] {
  const last: number[] = [];
  return xs.map((x) => {
    let lane = last.findIndex((l) => x - l >= gap);
    if (lane < 0) lane = last.length < maxLanes ? last.length : last.indexOf(Math.min(...last));
    last[lane] = x;
    return lane;
  });
}

export type Tick = { date: IsoDate; unit: "year" | "month" | "day"; at: number };

/** From finest to coarsest. Days and months fall on round dates, such as the 1st, 11th, and 21st. */
const STEPS: readonly { unit: Tick["unit"]; every: number }[] = [
  { unit: "day", every: 1 }, { unit: "day", every: 2 }, { unit: "day", every: 5 }, { unit: "day", every: 10 },
  { unit: "month", every: 1 }, { unit: "month", every: 2 }, { unit: "month", every: 3 }, { unit: "month", every: 6 },
  { unit: "year", every: 1 }, { unit: "year", every: 2 }, { unit: "year", every: 5 }, { unit: "year", every: 10 }, { unit: "year", every: 25 },
];

/** Labeled marks for the axis: the finest round step that gives at most `max` of them. */
export function ticks(span: Span, max: number): Tick[] {
  for (const step of STEPS) {
    const out = marks(span, step.unit, step.every, max);
    if (out.length <= max) return out;
  }
  return [];
}

function marks(span: Span, unit: Tick["unit"], every: number, max: number): Tick[] {
  const out: Tick[] = [];
  for (let n = Math.ceil(span.from); n <= span.to; n++) {
    const date = new Date(n * 86_400_000);
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
    const round =
      unit === "day" ? (d - 1) % every === 0 && (d === 1 || d + every <= 32)
      : unit === "month" ? d === 1 && m % every === 0
      : d === 1 && m === 0 && y % every === 0;
    if (round) out.push({ date: fromDayNumber(n), unit, at: (n - span.from) / (span.to - span.from) });
    if (out.length > max) break;
  }
  return out;
}
