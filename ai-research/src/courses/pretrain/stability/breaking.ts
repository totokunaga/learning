import { TRAIN, VALID } from "../shared/book";
import { aliveShare, BASE, train, type Config, type Point } from "../shared/run";
import { ALPHABET } from "../shared/tinyLm";

/**
 * Runs of the tiny letter model at learning rates from safe to far too high, each from four random starts. A run that
 * breaks does not end in NaN here. Its hidden neurons all go silent, and the model falls back to guessing letters by how
 * often they appear, which is what `LETTER_LOSS` measures.
 */
export const PEAKS = [0.003, 0.01, 0.03, 0.1, 0.2, 0.3, 0.5, 1] as const;
export const WARMUPS = [0, 100, 300] as const;
export type Warmup = (typeof WARMUPS)[number];
/** The seeds of the four random starts, shown as A to D. */
export const SEEDS = [2, 1, 3, 4] as const;

/** The validation loss of always predicting each letter with its share of the training text. */
export const LETTER_LOSS = (() => {
  const counts = new Float64Array(ALPHABET.length);
  for (const x of TRAIN) counts[x]!++;
  let loss = 0;
  for (const x of VALID) loss -= Math.log(counts[x]! / TRAIN.length);
  return loss / VALID.length;
})();

/** Below this, the run learned about as well as this model can in 600 steps. */
export const GOOD = 2.15;
export type Outcome = "learned" | "worse" | "broke";
export const outcomeOf = (val: number): Outcome => (val > LETTER_LOSS - 0.1 ? "broke" : val > GOOD ? "worse" : "learned");

export type Attempt = { seed: number; log: readonly Point[]; val: number; alive: number; outcome: Outcome };

export const configFor = (peak: number, warmup: number, seed: number): Config => ({
  ...BASE,
  seed,
  schedule: { peak, warmup, decay: "cosine", floor: 0.1 },
});

const cache = new Map<string, readonly Attempt[]>();

/** The same run from each of the four random starts. */
export function attempts(peak: number, warmup: number): readonly Attempt[] {
  const key = `${peak}/${warmup}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const result = SEEDS.map((seed) => {
    const run = train(configFor(peak, warmup, seed));
    const val = run.log.at(-1)!.val!;
    return { seed, log: run.log, val, alive: aliveShare(BASE.shape, run.params), outcome: outcomeOf(val) };
  });
  cache.set(key, result);
  return result;
}
