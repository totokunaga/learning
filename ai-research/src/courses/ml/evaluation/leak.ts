import { dot, gaussian, mean, range, rng, sigmoid } from "../../../lib/math";
import type { Point } from "../../../components/viz";

export type Question = { at: Point; answer: 0 | 1 };

/** Made up: two groups that overlap, so no rule can answer every new question. */
const draw = (n: number, rand: () => number): Question[] =>
  range(n).map((i) => {
    const answer = i % 2 === 0 ? 0 : 1;
    const side = answer === 1 ? 1 : -1;
    return { answer, at: [gaussian(rand) + 0.85 * side, gaussian(rand) + 0.51 * side] };
  });
const sets = (() => {
  const rand = rng(325);
  return { training: draw(100, rand), benchmark: draw(100, rand), fresh: draw(1000, rand) };
})();
export const TRAINING = sets.training;
export const BENCHMARK = sets.benchmark;
const FRESH = sets.fresh;

export type Rule = (at: Point) => 0 | 1;

/** Remembers every training question and gives the answer of the nearest one. */
export const memorizer = (training: readonly Question[]): Rule => ([x, y]) =>
  training.reduce((best, q) => {
    const d = (q.at[0] - x) ** 2 + (q.at[1] - y) ** 2;
    return d < best.d ? { d, answer: q.answer } : best;
  }, { d: Infinity, answer: 0 as 0 | 1 }).answer;

/** Logistic regression by gradient descent: two weights and a bias, so it cannot remember single questions. */
export function straightLine(training: readonly Question[]): Rule {
  let w = [0, 0];
  let b = 0;
  for (let step = 0; step < 150; step++) {
    const miss = training.map((q) => sigmoid(dot(w, q.at) + b) - q.answer);
    w = w.map((v, k) => v - 0.8 * mean(miss.map((m, i) => m * training[i]!.at[k]!)));
    b -= 0.8 * mean(miss);
  }
  return (at) => (dot(w, at) + b > 0 ? 1 : 0);
}

export const share = (rule: Rule, questions: readonly Question[]) => questions.filter((q) => rule(q.at) === q.answer).length / questions.length;

export type ModelId = "memorizer" | "line";
export type Outcome = Readonly<Record<ModelId, { rule: Rule; benchmark: number; fresh: number }>>;

/** Trains both models after the first `leaked` benchmark questions slipped into the training set. */
export function trainWithLeak(leaked: number): Outcome {
  const training = [...TRAINING, ...BENCHMARK.slice(0, leaked)];
  const grade = (rule: Rule) => ({ rule, benchmark: share(rule, BENCHMARK), fresh: share(rule, FRESH) });
  return { memorizer: grade(memorizer(training)), line: grade(straightLine(training)) };
}
