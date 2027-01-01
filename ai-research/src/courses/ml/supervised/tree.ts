import type { Flower, Label } from "./classifier";

/** 0 asks about the first feature (x), 1 about the second (y). */
export type Axis = 0 | 1;
/** "Is feature `axis` below `at`?" Yes goes to the first branch. */
export type Question = { axis: Axis; at: number };
type Span = readonly [number, number];
export type Box = readonly [x: Span, y: Span];

export type Node =
  | { kind: "leaf"; id: string; box: Box; rows: readonly number[] }
  | { kind: "split"; id: string; box: Box; q: Question; yes: Node; no: Node };
export type Leaf = Extract<Node, { kind: "leaf" }>;

export const seed = (data: readonly Flower[], box: Box): Node => ({ kind: "leaf", id: "", box, rows: data.map((_, i) => i) });

/** The leaves from left to right, which is also the order the page names them A, B, C. */
export const leaves = (n: Node): Leaf[] => (n.kind === "leaf" ? [n] : [...leaves(n.yes), ...leaves(n.no)]);

/** How many flowers of each kind. */
export function tally(rows: readonly number[], data: readonly Flower[]): readonly [number, number] {
  let ones = 0;
  for (const r of rows) ones += data[r]!.label;
  return [rows.length - ones, ones];
}

/** A region guesses its larger kind, or neither on a tie. */
export function guess(rows: readonly number[], data: readonly Flower[]): Label | null {
  const [a, b] = tally(rows, data);
  return a === b ? null : a > b ? 0 : 1;
}

/** The flowers a region gets wrong when it guesses its larger kind. */
export const wrong = (rows: readonly number[], data: readonly Flower[]) => Math.min(...tally(rows, data));

/** The flowers the whole tree gets wrong. */
export const mistakes = (n: Node, data: readonly Flower[]) => leaves(n).reduce((s, l) => s + wrong(l.rows, data), 0);

export const sides = (rows: readonly number[], data: readonly Flower[], q: Question) => {
  const yes = rows.filter((r) => data[r]!.at[q.axis] < q.at);
  return [yes, rows.filter((r) => data[r]!.at[q.axis] >= q.at)] as const;
};

/** Gini impurity of a region times its size: 0 when it holds one kind. It breaks ties between cuts with equal mistakes. */
const impurity = (rows: readonly number[], data: readonly Flower[]) => {
  const [a, b] = tally(rows, data);
  return rows.length ? (2 * a * b) / rows.length : 0;
};

/**
 * Tries a cut halfway between every pair of neighboring values, on both features, and keeps the one with the fewest
 * mistakes, then the purest sides. Null when the region already holds one kind, or every flower in it sits on one spot.
 */
export function best(rows: readonly number[], data: readonly Flower[]): Question | null {
  if (wrong(rows, data) === 0) return null;
  let top: { q: Question; score: readonly [number, number] } | null = null;
  for (const axis of [0, 1] as const) {
    const values = [...new Set(rows.map((r) => data[r]!.at[axis]))].sort((a, b) => a - b);
    for (let i = 0; i + 1 < values.length; i++) {
      const q = { axis, at: (values[i]! + values[i + 1]!) / 2 };
      const [yes, no] = sides(rows, data, q);
      const score = [wrong(yes, data) + wrong(no, data), impurity(yes, data) + impurity(no, data)] as const;
      if (!top || score[0] < top.score[0] || (score[0] === top.score[0] && score[1] < top.score[1] - 1e-12)) top = { q, score };
    }
  }
  return top?.q ?? null;
}

/** Replaces leaf `id` with a question and its two answers. */
export function ask(n: Node, id: string, q: Question, data: readonly Flower[]): Node {
  if (n.kind === "split") return { ...n, yes: ask(n.yes, id, q, data), no: ask(n.no, id, q, data) };
  if (n.id !== id) return n;
  const [yes, no] = sides(n.rows, data, q);
  const cut = (span: Span, upper: boolean): Span => (upper ? [q.at, span[1]] : [span[0], q.at]);
  const part = (upper: boolean): Box => (q.axis === 0 ? [cut(n.box[0], upper), n.box[1]] : [n.box[0], cut(n.box[1], upper)]);
  return {
    kind: "split",
    id,
    box: n.box,
    q,
    yes: { kind: "leaf", id: `${id}0`, box: part(false), rows: yes },
    no: { kind: "leaf", id: `${id}1`, box: part(true), rows: no },
  };
}

/** The leaf with the most mistakes, the first one on a tie. It is where the page starts after each question. */
export const worst = (n: Node, data: readonly Flower[]): Leaf => leaves(n).reduce((a, b) => (wrong(b.rows, data) > wrong(a.rows, data) ? b : a));

/** Lets the computer ask every question: the best cut of the worst leaf, until nothing is wrong or `limit` is reached. */
export function grow(data: readonly Flower[], box: Box, limit = 20): Node[] {
  const out = [seed(data, box)];
  while (out.length <= limit) {
    const tree = out.at(-1)!;
    const leaf = worst(tree, data);
    const q = best(leaf.rows, data);
    if (!q) break;
    out.push(ask(tree, leaf.id, q, data));
  }
  return out;
}
