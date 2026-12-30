export type Shape = readonly number[];
export type Op = "add" | "matmul" | "sum";

/** Line the shapes up from the right. Each pair must be equal, or one of the two must be 1 or missing. */
export function broadcast(a: Shape, b: Shape): Shape | null {
  const n = Math.max(a.length, b.length);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = a[a.length - n + i] ?? 1;
    const q = b[b.length - n + i] ?? 1;
    if (p !== q && p !== 1 && q !== 1) return null;
    out.push(p === 1 ? q : p);
  }
  return out;
}

/** For tensors with 2 or more dimensions. The last two are matrices, and the rest broadcast. */
export function matmulShape(a: Shape, b: Shape): Shape | null {
  if (a.at(-1) !== b.at(-2)) return null;
  const batch = broadcast(a.slice(0, -2), b.slice(0, -2));
  return batch && [...batch, a.at(-2)!, b.at(-1)!];
}

export type Question = {
  readonly id: "stretch" | "clash" | "fixed" | "batched" | "inner" | "sum" | "trap";
  readonly op: Op;
  readonly names: readonly [string, string];
  readonly a: Shape;
  readonly b: Shape;
  readonly code: string;
  /** Answers that sound right. `null` means that PyTorch raises an error. */
  readonly choices: readonly (Shape | null)[];
};

export const QUESTIONS: readonly Question[] = [
  { id: "stretch", op: "add", names: ["x", "y"], a: [3, 1], b: [4], code: "(x + y).shape", choices: [[3, 1], [3, 4], null] },
  { id: "clash", op: "add", names: ["x", "y"], a: [5, 3], b: [5], code: "(x + y).shape", choices: [[5, 3], [5, 5], null] },
  { id: "fixed", op: "add", names: ["x", "y"], a: [5, 3], b: [5, 1], code: "(x + y).shape", choices: [[5, 1], [5, 3], null] },
  { id: "batched", op: "matmul", names: ["x", "w"], a: [8, 2, 3], b: [3, 4], code: "(x @ w).shape", choices: [[8, 2, 4], [8, 3, 4], null] },
  { id: "inner", op: "matmul", names: ["x", "w"], a: [2, 3], b: [2, 3], code: "(x @ w).shape", choices: [[2, 3], [2, 2], null] },
  { id: "sum", op: "sum", names: ["x", ""], a: [2, 3], b: [], code: "x.sum(dim=0).shape", choices: [[2], [3], [1, 3]] },
  { id: "trap", op: "add", names: ["pred", "target"], a: [32, 1], b: [32], code: "(pred - target).shape", choices: [[32], [32, 1], [32, 32]] },
];

export const resultOf = ({ op, a, b }: Pick<Question, "op" | "a" | "b">): Shape | null => (op === "add" ? broadcast(a, b) : op === "matmul" ? matmulShape(a, b) : a.slice(1));

/** Written the way Python prints it. */
export const show = (s: Shape) => (s.length === 1 ? `(${s[0]},)` : `(${s.join(", ")})`);
