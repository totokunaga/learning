import { sum } from "../../../lib/math";

/** Surprise in bits: each halving of the probability adds 1. */
export const surprise = (p: number) => Math.log2(1 / p);
export const entropy = (p: readonly number[]) => sum(p.map((v) => (v > 0 ? v * surprise(v) : 0)));

const FLOOR = 0.01;
/** Gives one outcome a new share. The others keep their proportions, so the total stays 1. */
export function withShare(p: readonly number[], i: number, value: number): number[] {
  const v = Math.min(1 - FLOOR * (p.length - 1), Math.max(FLOOR, value));
  const rest = 1 - p[i]!;
  const next = p.map((q, j) => (j === i ? v : Math.max(FLOOR, (q / rest) * (1 - v))));
  /** The floor may have added a little, so take it back from the other large shares. */
  const extra = sum(next) - 1;
  const room = sum(next.map((q, j) => (j === i ? 0 : q - FLOOR)));
  return next.map((q, j) => (j === i || room <= 0 ? q : q - (extra * (q - FLOOR)) / room));
}

/** A plan of yes-or-no questions. A leaf is one outcome, and a fork asks "is it one of these?" about its `yes` side. */
export type Plan = { id: string; p: number; leaves: readonly number[]; fork: { yes: Plan; no: Plan } | null };

/** Huffman's method: join the two least likely groups again and again. No other plan needs fewer questions on average. */
export function bestPlan(p: readonly number[]): Plan {
  let groups: Plan[] = p.map((v, i) => ({ id: `${i}`, p: v, leaves: [i], fork: null }));
  while (groups.length > 1) {
    groups = [...groups].sort((a, b) => a.p - b.p || a.leaves.length - b.leaves.length || a.leaves[0]! - b.leaves[0]!);
    const [a, b, ...rest] = groups as [Plan, Plan, ...Plan[]];
    const [yes, no] = a.leaves.length < b.leaves.length || (a.leaves.length === b.leaves.length && a.leaves[0]! < b.leaves[0]!) ? [a, b] : [b, a];
    const leaves = [...yes.leaves, ...no.leaves].sort((x, y) => x - y);
    groups = [...rest, { id: leaves.join("+"), p: a.p + b.p, leaves, fork: { yes, no } }];
  }
  return groups[0]!;
}

type Spot = {
  plan: Plan;
  depth: number;
  /** Position from left to right, where each leaf takes 1. */
  x: number;
  parent: string | null;
  side: "yes" | "no" | null;
};
export function layout(root: Plan): Spot[] {
  const out: Spot[] = [];
  let next = 0;
  const place = (plan: Plan, depth: number, parent: string | null, side: Spot["side"]): number => {
    const x = plan.fork ? (place(plan.fork.yes, depth + 1, plan.id, "yes") + place(plan.fork.no, depth + 1, plan.id, "no")) / 2 : next++ + 0.5;
    out.push({ plan, depth, x, parent, side });
    return x;
  };
  place(root, 0, null, null);
  return out.sort((a, b) => a.depth - b.depth || a.x - b.x);
}

/** The forks and leaf passed on the way to one outcome. The number of questions is one less than its length. */
export function pathTo(plan: Plan, leaf: number): Plan[] {
  if (!plan.fork) return [plan];
  const side = plan.fork.yes.leaves.includes(leaf) ? plan.fork.yes : plan.fork.no;
  return [plan, ...pathTo(side, leaf)];
}
export const questionsFor = (plan: Plan, leaf: number) => pathTo(plan, leaf).length - 1;
export const averageQuestions = (plan: Plan, p: readonly number[]) => sum(p.map((v, i) => v * questionsFor(plan, i)));

/**
 * Which story the readout tells. "even" is when the chances differ but every outcome still takes the same number of
 * questions. "nearly-sure" is when one outcome is so likely that the one-question minimum keeps the average well above
 * the entropy.
 */
export type Verdict = "equal" | "even" | "nearly-sure" | "uneven";
export function verdict(p: readonly number[], plan: Plan): Verdict {
  const counts = p.map((_, i) => questionsFor(plan, i));
  if (counts.every((n) => n === counts[0])) return p.every((v) => Math.abs(v - 1 / p.length) < 0.005) ? "equal" : "even";
  return Math.max(...p) > 0.75 && averageQuestions(plan, p) - entropy(p) > 0.3 ? "nearly-sure" : "uneven";
}

export type PresetId = "equal" | "halving" | "sure";
export const PRESETS: Readonly<Record<PresetId, readonly number[]>> = {
  equal: [0.25, 0.25, 0.25, 0.25],
  halving: [0.5, 0.25, 0.125, 0.125],
  sure: [0.94, 0.02, 0.02, 0.02],
};
