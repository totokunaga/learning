import { range } from "../../../lib/math";

/** How many wrong answers each of `guessers` gets on `examples` yes-or-no questions, when all of them toss a coin. */
export const play = (guessers: number, examples: number, rand: () => number): number[] =>
  range(guessers).map(() => {
    let wrong = 0;
    for (let i = 0; i < examples; i++) if (rand() < 0.5) wrong++;
    return wrong;
  });

export const DELTA = 0.05;
/** Hoeffding plus the union bound: with probability 1 − δ, no guesser's error on the sample is further than this from its true error. */
export const widestGap = (guessers: number, examples: number, delta = DELTA) => Math.sqrt(Math.log((2 * guessers) / delta) / (2 * examples));
/** The same turned around: examples needed so that every gap stays under `gap`. */
export const examplesFor = (guessers: number, gap: number, delta = DELTA) => Math.ceil(Math.log((2 * guessers) / delta) / (2 * gap * gap));

export const BINS = 25;
/** How many guessers fall into each error band. An error exactly on a border goes to the right one. */
export function histogram(wrong: readonly number[], examples: number): number[] {
  const out = range(BINS).map(() => 0);
  for (const w of wrong) out[Math.min(BINS - 1, Math.floor((w * BINS) / examples))]!++;
  return out;
}
