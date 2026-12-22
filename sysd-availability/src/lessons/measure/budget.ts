import { downtimeSeconds, PERIOD_SECONDS, type Availability } from "../shared/availability";

export const MONTH_DAYS = 30;

/** Days of the month when the team plans to ship a new version, about twice a week. */
export const RELEASE_DAYS: readonly number[] = [2, 5, 9, 12, 16, 19, 23, 26, 30];

/** The team's own goals the student can pick. */
export const SLOS: readonly Availability[] = [0.999, 0.9995, 0.9999];

/** Incident lengths the student can add, in minutes. */
export const INCIDENT_MINUTES: readonly number[] = [5, 30, 120, 480];

/**
 * Credit owed, as a share of the monthly bill, when the month's availability falls below each line.
 * Copied from the Amazon EC2 single-instance SLA (updated 25 May 2022).
 */
export const SLA_CREDITS: readonly { readonly below: Availability; readonly credit: number }[] = [
  { below: 0.995, credit: 10 },
  { below: 0.99, credit: 30 },
  { below: 0.95, credit: 100 },
];

export const SLA = SLA_CREDITS[0]!.below;

/** At most one incident per day. `day` runs from 1 to 30. */
export type Incident = { readonly day: number; readonly minutes: number };

export type Plan = { readonly slo: Availability; readonly incidents: readonly Incident[] };

export type Release = { readonly day: number; readonly shipped: boolean };

const MONTH_MINUTES = PERIOD_SECONDS.month / 60;

/** Minutes of downtime the SLO allows in one month. 43.8 at 99.9%. */
export const budgetMinutes = (slo: Availability) => downtimeSeconds(slo, "month") / 60;

/** Adds an incident on an empty day, or removes the one already there. */
export function toggleIncident(plan: Plan, day: number, minutes: number): Plan {
  const has = plan.incidents.some((i) => i.day === day);
  const incidents = has
    ? plan.incidents.filter((i) => i.day !== day)
    : [...plan.incidents, { day, minutes }].sort((a, b) => a.day - b.day);
  return { ...plan, incidents };
}

export const downMinutes = (plan: Plan) => plan.incidents.reduce((s, i) => s + i.minutes, 0);

/** Budget left at the end of each day, index 0 for day 1. Goes below zero once the SLO is missed. */
export function burn(plan: Plan): readonly number[] {
  let left = budgetMinutes(plan.slo);
  return Array.from({ length: MONTH_DAYS }, (_, d) => {
    for (const i of plan.incidents) if (i.day === d + 1) left -= i.minutes;
    return left;
  });
}

/** The day the budget ran out, or null if some is left at the end of the month. */
export function freezeDay(plan: Plan): number | null {
  const i = burn(plan).findIndex((left) => left <= 0);
  return i < 0 ? null : i + 1;
}

/** A release ships only if budget was left when its day began. */
export function releases(plan: Plan): readonly Release[] {
  const frozen = freezeDay(plan);
  return RELEASE_DAYS.map((day) => ({ day, shipped: frozen === null || day <= frozen }));
}

/** The month's SLI: the share of the month the service was up. */
export const monthAvailability = (plan: Plan): Availability => 1 - downMinutes(plan) / MONTH_MINUTES;

/** Credit owed as a share of the bill: 0, 10, 30, or 100. */
export function credit(a: Availability): number {
  return SLA_CREDITS.filter((c) => a < c.below).at(-1)?.credit ?? 0;
}
