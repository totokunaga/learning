import type { IsoDate } from "../../../geo/dates";
import type { PersonId } from "../../../people/people";

/** Who stopped a plan to fix the crown's finances. */
export type Blocker = "court" | "notables" | "parlement" | "provinces";
export const BLOCKERS: readonly Blocker[] = ["court", "notables", "parlement", "provinces"];

export type Outcome = { kind: "blocked"; by: Blocker } | { kind: "postponed" } | { kind: "summoned" };

export type Attempt = {
  id: "turgot" | "necker" | "calonne" | "brienne" | "mayEdicts" | "summons";
  from: IsoDate;
  to: IsoDate;
  minister: PersonId | null;
  outcome: Outcome;
};

/** The ways out the crown tried, in order. Each one ends on the day it failed or was given up. */
export const ATTEMPTS: readonly Attempt[] = [
  // Turgot became controller-general on 24 August 1774 and was dismissed on 12 May 1776.
  { id: "turgot", from: "1774-08-24", to: "1776-05-12", minister: "turgot", outcome: { kind: "blocked", by: "court" } },
  // Necker ran the finances from 29 June 1777 and was dismissed on 19 May 1781.
  { id: "necker", from: "1777-06-29", to: "1781-05-19", minister: "necker", outcome: { kind: "postponed" } },
  // Calonne's plan of 20 August 1786; he fell on 8 April 1787, while the Notables still sat.
  { id: "calonne", from: "1786-08-20", to: "1787-04-08", minister: "calonne", outcome: { kind: "blocked", by: "notables" } },
  // Brienne took charge on 1 May 1787. The Parlement, exiled to Troyes, was recalled on 20 September.
  { id: "brienne", from: "1787-05-01", to: "1787-09-20", minister: "brienne", outcome: { kind: "blocked", by: "parlement" } },
  // The May Edicts of 8 May 1788, then the Day of the Tiles (7 June) and the Vizille assembly (21 July).
  { id: "mayEdicts", from: "1788-05-08", to: "1788-07-21", minister: "brienne", outcome: { kind: "blocked", by: "provinces" } },
  // On 8 August 1788 the Estates-General was set for 1 May 1789. On 16 August the treasury paid some debts in notes.
  { id: "summons", from: "1788-08-08", to: "1788-08-16", minister: "brienne", outcome: { kind: "summoned" } },
];

/** The blockers that had said no by the time attempt `step` was tried, counting that attempt. */
export function blockedSoFar(step: number): Blocker[] {
  return ATTEMPTS.slice(0, step + 1).flatMap((a) => (a.outcome.kind === "blocked" ? [a.outcome.by] : []));
}
