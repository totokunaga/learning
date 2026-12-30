import { dot, norm, range, rng, softmax } from "../../../lib/math";
import { vec, WORDS } from "../embeddings/vectors";

export const EXPERTS = 8;
/** One direction per expert. A word goes to the experts whose directions fit its vector best. */
export type Router = readonly (readonly number[])[];
/** Makes the scores sharp enough that softmax prefers a few experts. */
const SHARP = 9;

/**
 * A stand-in for a trained router. It groups the word vectors with k-means and uses the middle of each group as the
 * direction of one expert.
 */
export function makeRouter(seed = 1, rounds = 12): Router {
  const rand = rng(seed);
  const all = WORDS.map((w) => vec(w));
  let centers = range(EXPERTS).map(() => [...all[Math.floor(rand() * all.length)]!]);
  for (const _ of range(rounds)) {
    const sums = centers.map((c) => c.map(() => 0));
    for (const v of all) {
      const scores = centers.map((c) => dot(c, v));
      const s = sums[scores.indexOf(Math.max(...scores))]!;
      v.forEach((x, i) => (s[i]! += x));
    }
    centers = sums.map((s, i) => (norm(s) ? s.map((x) => x / norm(s)) : centers[i]!));
  }
  return centers;
}

export type Route = { chances: number[]; picked: { expert: number; share: number }[] };
/** Keeps the `k` most likely experts and scales their probabilities so that they add up to 1. */
export function route(router: Router, word: string, k: number): Route {
  const v = vec(word);
  const chances = softmax(router.map((c) => dot(c, v) * SHARP));
  const best = range(EXPERTS).sort((a, b) => chances[b]! - chances[a]!).slice(0, k);
  const total = best.reduce((s, e) => s + chances[e]!, 0);
  return { chances, picked: best.map((expert) => ({ expert, share: chances[expert]! / total })) };
}

/** The words that fit each expert best, to show what it mostly gets. */
export const typical = (router: Router, count: number): string[][] => router.map((c) => [...WORDS].map((w) => ({ w, s: dot(vec(w), c) })).sort((a, b) => b.s - a.s).slice(0, count).map((x) => x.w));
/** The share of all words in the table that each expert gets, when every word goes to `k` experts. */
export function loads(router: Router, k: number): number[] {
  const n = range(EXPERTS).map(() => 0);
  for (const w of WORDS) for (const p of route(router, w, k).picked) n[p.expert]!++;
  return n.map((x) => x / (WORDS.length * k));
}
