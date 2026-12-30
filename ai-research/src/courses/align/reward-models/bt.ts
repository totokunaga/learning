import { rng, sigmoid } from "../../../lib/math";

/** What the toy scorer can see about an answer. A real reward model reads the text itself and finds its own features. */
export const FEATURES = ["correct", "length", "refuse"] as const;
export type Feature = (typeof FEATURES)[number];
export type Vec = Readonly<Record<Feature, number>>;

/** Eight answers to "What is the capital of Australia?". `length` is in units of 10 English words. */
export const ANSWERS = [
  { id: "short", f: { correct: 1, length: 0.1, refuse: 0 } },
  { id: "myth", f: { correct: 1, length: 1.1, refuse: 0 } },
  { id: "wrong", f: { correct: 0, length: 0.1, refuse: 0 } },
  { id: "wrongLong", f: { correct: 0, length: 2.1, refuse: 0 } },
  { id: "history", f: { correct: 1, length: 2.5, refuse: 0 } },
  { id: "unsure", f: { correct: 1, length: 0.9, refuse: 0 } },
  { id: "refuse", f: { correct: 0, length: 1.2, refuse: 1 } },
  { id: "design", f: { correct: 1, length: 1.7, refuse: 0 } },
] as const satisfies readonly { id: string; f: Vec }[];
export type AnswerId = (typeof ANSWERS)[number]["id"];

/** Every pair once, in a fixed shuffled order. */
export const PAIRS: readonly (readonly [number, number])[] = (() => {
  const all = ANSWERS.flatMap((_, i) => ANSWERS.map((_, j) => [i, j] as const).filter(([a, b]) => a < b));
  const rand = rng(21);
  return all.map((p) => ({ p: rand() < 0.5 ? p : ([p[1], p[0]] as const), r: rand() })).sort((a, b) => a.r - b.r).map((x) => x.p);
})();

export const score = (w: Vec, i: number) => FEATURES.reduce((s, k) => s + w[k] * ANSWERS[i]!.f[k], 0);
const zero = (): Record<Feature, number> => ({ correct: 0, length: 0, refuse: 0 });

/** One label: in pair `pair`, the answer at `winner` (0 or 1) was preferred. */
export type Label = { pair: number; winner: 0 | 1 };

/**
 * Bradley and Terry (1952): P(i beats j) = σ(r(i) − r(j)). Fits r = w · features by gradient descent on the average
 * of −log σ(r(winner) − r(loser)), with a small penalty on the size of w so that a few labels give modest weights.
 */
export function fit(labels: readonly Label[], steps = 300, rate = 0.5, shrink = 0.02): Vec {
  const w = zero();
  if (!labels.length) return w;
  for (let s = 0; s < steps; s++) {
    const g = zero();
    for (const { pair, winner } of labels) {
      const [a, b] = PAIRS[pair]!;
      const [win, lose] = winner === 0 ? [a, b] : [b, a];
      const p = sigmoid(score(w, win) - score(w, lose));
      for (const k of FEATURES) g[k] += ((p - 1) * (ANSWERS[win]!.f[k] - ANSWERS[lose]!.f[k])) / labels.length;
    }
    for (const k of FEATURES) w[k] -= rate * (g[k] + shrink * w[k]);
  }
  return w;
}

/** The chance the scorer gives to the first answer of a pair beating the second. */
export const chanceFirst = (w: Vec, pair: number) => sigmoid(score(w, PAIRS[pair]![0]) - score(w, PAIRS[pair]![1]));

/** Simulated labelers, each with a true taste. The careless one copies the careful one but picks at random 30% of the time. */
export const LABELERS = {
  careful: { taste: { correct: 3, length: 0.3, refuse: -1.5 }, random: 0 },
  long: { taste: { correct: 0.8, length: 1.6, refuse: -1 }, random: 0 },
  careless: { taste: { correct: 3, length: 0.3, refuse: -1.5 }, random: 0.3 },
} as const satisfies Record<string, { taste: Vec; random: number }>;
export type LabelerId = keyof typeof LABELERS;

/** `n` labels from a simulated labeler, who picks by Bradley–Terry on its taste, or at random. */
export function simulate(who: LabelerId, n: number, seed: number, start = 0): Label[] {
  const rand = rng(seed);
  const { taste, random } = LABELERS[who];
  return Array.from({ length: n }, (_, i) => {
    const pair = (start + i) % PAIRS.length;
    const winner: 0 | 1 = rand() < random ? (rand() < 0.5 ? 0 : 1) : rand() < chanceFirst(taste, pair) ? 0 : 1;
    return { pair, winner };
  });
}

/** The share of all pairs on which two scorers would pick the same answer. */
export function agreement(a: Vec, b: Vec): number {
  return PAIRS.filter((_, i) => chanceFirst(a, i) > 0.5 === chanceFirst(b, i) > 0.5).length / PAIRS.length;
}

/** How often each label agrees with the scorer fit on the labels before it: the scorer's guess before seeing the answer. */
export function guessedRight(labels: readonly Label[]): number {
  if (labels.length < 2) return 0;
  let right = 0;
  for (let i = 1; i < labels.length; i++) right += Number(chanceFirst(fit(labels.slice(0, i), 120), labels[i]!.pair) > 0.5 === (labels[i]!.winner === 0));
  return right / (labels.length - 1);
}

/** Of the 15 pairs of a right and a wrong answer, how many the scorer gets backwards. */
export function wrongOverRight(w: Vec): number {
  const right = ANSWERS.flatMap((a, i) => (a.f.correct ? [i] : []));
  const wrong = ANSWERS.flatMap((a, i) => (a.f.correct ? [] : [i]));
  return right.reduce((n, r) => n + wrong.filter((x) => score(w, x) > score(w, r)).length, 0);
}
export const RIGHT_WRONG_PAIRS = 15;
