export type CheckId = "lint" | "types" | "tests" | "holdout" | "judge" | "person";

export type FlawId = "unused" | "type" | "overlap" | "gamed" | "scope" | "wrong-spec";

/** One flaw of each kind that a change might carry. */
export const FLAWS: readonly FlawId[] = ["unused", "type", "overlap", "gamed", "scope", "wrong-spec"];

/** What one run of a check takes, and the flaws it can see. Every number is made up for the demo. */
export type Check = { seconds: number; cents: number; catches: readonly FlawId[] };

export const CHECKS: Readonly<Record<CheckId, Check>> = {
  lint: { seconds: 2, cents: 0, catches: ["unused"] },
  types: { seconds: 5, cents: 0, catches: ["type"] },
  tests: { seconds: 10, cents: 0, catches: ["overlap"] },
  holdout: { seconds: 60, cents: 3, catches: ["overlap", "gamed"] },
  judge: { seconds: 90, cents: 10, catches: ["scope"] },
  person: { seconds: 1_200, cents: 2_000, catches: FLAWS },
};

export const CHEAP_FIRST: readonly CheckId[] = ["lint", "types", "tests", "holdout", "judge", "person"];

export type Spent = { seconds: number; cents: number };

/** Runs the checks in order until one sees the flaw. */
export function catchFlaw(order: readonly CheckId[], flaw: FlawId): Spent & { ran: readonly CheckId[] } {
  const at = order.findIndex((id) => CHECKS[id].catches.includes(flaw));
  const ran = order.slice(0, at + 1);
  return { ran, ...total(ran.map((id) => CHECKS[id])) };
}

/** The time and money it takes to catch one flaw of each kind. */
export const catchAll = (order: readonly CheckId[]): Spent => total(FLAWS.map((f) => catchFlaw(order, f)));

const total = (parts: readonly Spent[]): Spent => ({
  seconds: parts.reduce((n, p) => n + p.seconds, 0),
  cents: parts.reduce((n, p) => n + p.cents, 0),
});

/** Moves one check up or down by one place. */
export function move(order: readonly CheckId[], from: number, by: -1 | 1): readonly CheckId[] {
  const next = [...order];
  const [moved] = next.splice(from, 1);
  next.splice(from + by, 0, moved!);
  return next;
}
