import { range } from "../../../lib/math";

/**
 * Speculative sampling (Leviathan et al., 2022; Chen et al., 2023) on a toy language of six tokens. Both models are
 * tables of next-token probabilities given the previous token. The draft proposes k tokens. The target checks them all
 * in one pass: it accepts token x with probability min(1, p(x) / q(x)). At the first rejection it samples a
 * replacement from the leftover distribution max(0, p − q), normalized, and stops. If all k are accepted, it adds one
 * more token of its own. The tokens that come out follow the target's probabilities exactly.
 */

export const VOCAB = ["the", "cat", "dog", "sat", "ran", "."] as const;

/** The target model: p(next | previous). Each row sums to 1. */
type Table = readonly (readonly number[])[];

export const TARGET: Table = [
  [0.0, 0.45, 0.4, 0.05, 0.05, 0.05],
  [0.05, 0.0, 0.05, 0.55, 0.25, 0.1],
  [0.05, 0.05, 0.0, 0.2, 0.6, 0.1],
  [0.6, 0.05, 0.05, 0.0, 0.05, 0.25],
  [0.55, 0.05, 0.05, 0.05, 0.0, 0.3],
  [0.85, 0.05, 0.05, 0.0, 0.0, 0.05],
];

export type DraftId = "good" | "poor";

/** Two drafts: one close to the target, one that has the wrong idea about cats and dogs. */
export const DRAFTS: Readonly<Record<DraftId, Table>> = {
  good: [
    [0.0, 0.3, 0.55, 0.05, 0.05, 0.05],
    [0.05, 0.0, 0.1, 0.4, 0.35, 0.1],
    [0.05, 0.1, 0.0, 0.35, 0.4, 0.1],
    [0.5, 0.1, 0.05, 0.05, 0.05, 0.25],
    [0.45, 0.1, 0.05, 0.05, 0.05, 0.3],
    [0.75, 0.1, 0.05, 0.05, 0.0, 0.05],
  ],
  poor: [
    [0.0, 0.1, 0.1, 0.4, 0.3, 0.1],
    [0.3, 0.0, 0.3, 0.1, 0.1, 0.2],
    [0.3, 0.3, 0.0, 0.1, 0.1, 0.2],
    [0.2, 0.3, 0.3, 0.0, 0.1, 0.1],
    [0.2, 0.3, 0.3, 0.1, 0.0, 0.1],
    [0.3, 0.2, 0.2, 0.1, 0.1, 0.1],
  ],
};

/** The chance that the target accepts the draft's next token: the sum of min(p, q). */
export const acceptance = (p: readonly number[], q: readonly number[]) => p.reduce((s, pi, i) => s + Math.min(pi, q[i]!), 0);

/** max(0, p − q), scaled to sum to 1. */
export function leftover(p: readonly number[], q: readonly number[]): number[] {
  const r = p.map((pi, i) => Math.max(0, pi - q[i]!));
  const total = r.reduce((a, b) => a + b, 0);
  return total > 0 ? r.map((x) => x / total) : [...p];
}

const sample = (probs: readonly number[], u: number) => {
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i]!;
    if (u < acc) return i;
  }
  return probs.length - 1;
};

export type Proposal = { token: number; p: number; q: number; u: number; accepted: boolean };
/**
 * `drafted` holds all k tokens the draft proposed, which the target scores in one pass. `proposals` stops at the first
 * rejection, because the tokens after it are thrown away unchecked.
 */
export type Step = { drafted: number[]; proposals: Proposal[]; extra: number; extraFrom: "leftover" | "target"; output: number[] };

/** One draft-and-check step after token `prev`. `rand` gives numbers in [0, 1). */
export function step(prev: number, k: number, q: Table, rand: () => number): Step {
  const guesses: number[] = [];
  let at = prev;
  for (let i = 0; i < k; i++) {
    const tok = sample(q[at]!, rand());
    guesses.push(tok);
    at = tok;
  }
  const proposals: Proposal[] = [];
  const output: number[] = [];
  at = prev;
  for (const tok of guesses) {
    const p = TARGET[at]![tok]!;
    const qq = q[at]![tok]!;
    const u = rand();
    const accepted = u < Math.min(1, p / qq);
    proposals.push({ token: tok, p, q: qq, u, accepted });
    if (!accepted) {
      const extra = sample(leftover(TARGET[at]!, q[at]!), rand());
      output.push(extra);
      return { drafted: guesses, proposals, extra, extraFrom: "leftover", output };
    }
    output.push(tok);
    at = tok;
  }
  const extra = sample(TARGET[at]!, rand());
  output.push(extra);
  return { drafted: guesses, proposals, extra, extraFrom: "target", output };
}

/** The exact expected number of tokens per target pass after `prev`: accepted draft tokens plus the one the target adds. */
export function expectedTokens(prev: number, k: number, q: Table): number {
  /** f(c, j): expected accepted tokens among j remaining proposals after token c. */
  const f = (c: number, j: number): number =>
    j === 0 ? 0 : range(VOCAB.length).reduce((s, x) => s + Math.min(TARGET[c]![x]!, q[c]![x]!) * (1 + f(x, j - 1)), 0);
  return 1 + f(prev, k);
}

export type Run = { firstCounts: number[]; meanTokens: number; passes: number };

/** Many independent steps from the same start, to compare the first token out with the target's probabilities. */
export function runMany(prev: number, k: number, q: Table, passes: number, rand: () => number): Run {
  const firstCounts = VOCAB.map(() => 0);
  let tokens = 0;
  for (let i = 0; i < passes; i++) {
    const s = step(prev, k, q, rand);
    firstCounts[s.output[0]!]!++;
    tokens += s.output.length;
  }
  return { firstCounts, meanTokens: tokens / passes, passes };
}
