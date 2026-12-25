/** The three orders of the Estates-General. */
export type Order = "clergy" | "nobility" | "third";
export const ORDERS: readonly Order[] = ["clergy", "nobility", "third"];

/** How the Estates-General counts: one vote per order, or one vote per deputy. */
export type Rule = "order" | "head";

/** Deputies elected in 1789. Later counts vary by a few seats. */
export const DEPUTIES_1789: Readonly<Record<Order, number>> = { clergy: 291, nobility: 270, third: 578 };

/**
 * The seats of each order. With `doubled` false, the Third gets as many seats as the average of
 * the other two, as if the king had not doubled it in December 1788. That case never happened.
 */
export function seats(doubled: boolean): Record<Order, number> {
  const { clergy, nobility, third } = DEPUTIES_1789;
  return { clergy, nobility, third: doubled ? third : Math.round((clergy + nobility) / 2) };
}

/** How many deputies of each privileged order vote with the Third Estate. The whole Third Estate always does. */
export type Joiners = { clergy: number; nobility: number };

export type Tally = {
  seats: Record<Order, number>;
  /** Deputies for and against the Third Estate's side, in each order. */
  byOrder: Record<Order, { yes: number; no: number }>;
  /** Under "order", how many of the three orders said yes. Under "head", how many deputies did. */
  yes: number;
  no: number;
  passes: boolean;
};

const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));

/** Counts a vote on the Third Estate's side, with the given privileged deputies joining it. */
export function tally(rule: Rule, doubled: boolean, joiners: Joiners): Tally {
  const s = seats(doubled);
  const yesIn: Record<Order, number> = { clergy: clamp(joiners.clergy, s.clergy), nobility: clamp(joiners.nobility, s.nobility), third: s.third };
  const byOrder = Object.fromEntries(ORDERS.map((o) => [o, { yes: yesIn[o], no: s[o] - yesIn[o] }])) as Tally["byOrder"];
  if (rule === "order") {
    const yes = ORDERS.filter((o) => byOrder[o].yes > byOrder[o].no).length;
    return { seats: s, byOrder, yes, no: 3 - yes, passes: yes >= 2 };
  }
  const yes = ORDERS.reduce((sum, o) => sum + byOrder[o].yes, 0);
  const no = ORDERS.reduce((sum, o) => sum + byOrder[o].no, 0);
  return { seats: s, byOrder, yes, no, passes: yes > no };
}
