export type GateKind = "NOT" | "AND" | "OR" | "NAND" | "XOR";

export type Gate = {
  arity: 1 | 2;
  fn: (a: boolean, b: boolean) => boolean;
  rule: string;
};

export const GATES: Record<GateKind, Gate> = {
  NOT: { arity: 1, fn: (a) => !a, rule: "flips its input: 1 becomes 0 and 0 becomes 1." },
  AND: { arity: 2, fn: (a, b) => a && b, rule: "outputs 1 only when both inputs are 1." },
  OR: { arity: 2, fn: (a, b) => a || b, rule: "outputs 1 when at least one input is 1." },
  NAND: { arity: 2, fn: (a, b) => !(a && b), rule: "is AND followed by NOT, so it outputs 0 only when both inputs are 1." },
  XOR: { arity: 2, fn: (a, b) => a !== b, rule: "means exclusive OR. It outputs 1 only when the inputs differ." },
};

export const GATE_KINDS: readonly GateKind[] = ["NOT", "AND", "OR", "NAND", "XOR"];

export type TruthRow = { inputs: readonly boolean[]; out: boolean };

export function truthTable(kind: GateKind): TruthRow[] {
  const { arity, fn } = GATES[kind];
  return Array.from({ length: 2 ** arity }, (_, n) => {
    const inputs = Array.from({ length: arity }, (_, i) => ((n >> (arity - 1 - i)) & 1) === 1);
    return { inputs, out: fn(inputs[0]!, inputs[1] ?? false) };
  });
}

export function rowIndex(inputs: readonly boolean[]): number {
  return inputs.reduce((n, bit) => n * 2 + (bit ? 1 : 0), 0);
}
