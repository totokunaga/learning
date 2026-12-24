import type { Bi } from "../../../i18n";

export type GateKind = "NOT" | "AND" | "OR" | "NAND" | "XOR";

export type Gate = {
  arity: 1 | 2;
  fn: (a: boolean, b: boolean) => boolean;
  /** Finishes a sentence that starts with the gate's name. */
  rule: Bi;
};

export const GATES: Record<GateKind, Gate> = {
  NOT: {
    arity: 1,
    fn: (a) => !a,
    rule: { en: "flips its input, so 1 becomes 0 and 0 becomes 1.", ja: "は入力を反転させます。1は0に、0は1になります。", fr: "inverse son entrée : 1 devient 0 et 0 devient 1." },
  },
  AND: {
    arity: 2,
    fn: (a, b) => a && b,
    rule: { en: "outputs 1 only when both inputs are 1.", ja: "は、両方の入力が1のときだけ1を出力します。", fr: "donne 1 seulement quand les deux entrées valent 1." },
  },
  OR: {
    arity: 2,
    fn: (a, b) => a || b,
    rule: { en: "outputs 1 when at least one input is 1.", ja: "は、少なくとも1つの入力が1なら1を出力します。", fr: "donne 1 quand au moins une entrée vaut 1." },
  },
  NAND: {
    arity: 2,
    fn: (a, b) => !(a && b),
    rule: {
      en: "is AND followed by NOT, so it outputs 0 only when both inputs are 1.",
      ja: "はANDのあとにNOTをつないだものです。そのため、両方の入力が1のときだけ0を出力します。",
      fr: "est une porte AND suivie d’une porte NOT : elle donne 0 seulement quand les deux entrées valent 1.",
    },
  },
  XOR: {
    arity: 2,
    fn: (a, b) => a !== b,
    rule: {
      en: "means exclusive OR. It outputs 1 only when the inputs differ.",
      ja: "は exclusive OR（排他的論理和）の略です。2つの入力が異なるときだけ1を出力します。",
      fr: "veut dire « OU exclusif ». Elle donne 1 seulement quand les entrées sont différentes.",
    },
  },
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
