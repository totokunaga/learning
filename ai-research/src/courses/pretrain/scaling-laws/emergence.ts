import { rng } from "../../../lib/math";

/**
 * The argument of Schaeffer, Miranda, and Koyejo (2023), with made-up numbers. The loss per answer token falls as a
 * smooth power law of model size, so the chance of getting one token right rises smoothly. A task scored by exact match
 * needs all k tokens of the answer right, so its score is that chance to the power k, which stays near 0 and then shoots
 * up. A score that counts the right tokens one by one rises smoothly instead.
 */
export const SIZES: readonly number[] = Array.from({ length: 11 }, (_, i) => 10 ** (7 + i / 2));
export const LENGTHS = [1, 3, 10, 30] as const;
export const QUESTIONS = [100, 10_000] as const;
export type Metric = "exact" | "tokens";

/** Made up: the loss per answer token, in nats, of a model with `n` parameters. */
export const tokenLoss = (n: number) => 2 * (n / 1e7) ** -0.4;
/** The chance that the model gets one answer token right. */
export const tokenRight = (n: number) => Math.exp(-tokenLoss(n));

/** The expected score of a model on answers `k` tokens long. */
export const expected = (metric: Metric, n: number, k: number) => (metric === "exact" ? tokenRight(n) ** k : tokenRight(n));

/**
 * The score each model would get on a test of `questions` questions, drawn at random with a fixed seed. A small test
 * cannot see a score below one question in `questions`, so a small model's real but tiny ability reads as 0.
 */
export function measured(metric: Metric, k: number, questions: number): readonly (readonly [number, number])[] {
  return SIZES.map((n, i) => {
    const rand = rng(1000 * k + 7 * i + questions);
    const p = tokenRight(n);
    let score = 0;
    for (let q = 0; q < questions; q++) {
      let right = 0;
      for (let t = 0; t < k; t++) if (rand() < p) right++;
      score += metric === "exact" ? (right === k ? 1 : 0) : right / k;
    }
    return [n, score / questions] as const;
  });
}

/** The first size at which the expected score reaches `level`, between two measured sizes, or null. */
export function crossing(metric: Metric, k: number, level: number): number | null {
  let lo = SIZES[0]!;
  let hi = SIZES.at(-1)!;
  if (expected(metric, lo, k) >= level) return lo;
  if (expected(metric, hi, k) < level) return null;
  for (let i = 0; i < 60; i++) {
    const mid = Math.sqrt(lo * hi);
    if (expected(metric, mid, k) >= level) hi = mid;
    else lo = mid;
  }
  return hi;
}
