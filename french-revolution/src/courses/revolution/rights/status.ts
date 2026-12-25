import { dayNumber, type IsoDate } from "../../../geo/dates";

/**
 * A group's standing at one moment. "none" is slavery or no legal standing at all, "limited" is
 * some rights but fewer than other French people had, "equal" is the same rights as other French
 * people in the same position, and "independent" is a people who left French rule.
 */
export type Status = "none" | "limited" | "equal" | "independent";

/** From `from` until the next step, the group had `status`. */
export type Step = { from: IsoDate; status: Status };

/** A stretch of time with one status, for drawing a lane as bars. */
export type Segment<S extends Step> = { step: S; from: number; to: number };

/** The step in force on `date`, or null before the first one. Steps must be in date order. */
export function stepAt<S extends Step>(steps: readonly S[], date: IsoDate): S | null {
  const n = dayNumber(date);
  return steps.filter((s) => dayNumber(s.from) <= n).at(-1) ?? null;
}

/** The steps as day-number spans, each ending where the next begins and the last at `end`. */
export function segments<S extends Step>(steps: readonly S[], end: IsoDate): Segment<S>[] {
  const stop = dayNumber(end);
  return steps
    .map((step, i) => ({ step, from: dayNumber(step.from), to: i + 1 < steps.length ? dayNumber(steps[i + 1]!.from) : stop }))
    .filter((s) => s.from < stop)
    .map((s) => ({ ...s, to: Math.min(s.to, stop) }));
}

/** Every date on which some lane changes after its first step, in order, without repeats. */
export function changeDates(lanes: readonly { steps: readonly Step[] }[]): IsoDate[] {
  const all = new Set(lanes.flatMap((l) => l.steps.slice(1).map((s) => s.from)));
  return [...all].sort((a, b) => dayNumber(a) - dayNumber(b));
}
