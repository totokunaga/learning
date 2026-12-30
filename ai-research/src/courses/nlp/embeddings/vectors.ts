import { dot, norm } from "../../../lib/math";
import type { Near, Vec } from "./skipgram";
import packed from "./glove.txt?raw";

/**
 * Real word vectors: a part of GloVe, trained by Stanford on Wikipedia and news text, 50 numbers per word. It holds about
 * 2,000 common English words and some more that the demos need. The file has the words on one line, then all numbers as
 * one byte each. Every vector has length 1, so a dot product is a cosine similarity.
 */
const [words = "", base64 = ""] = packed.split("\n");
const SIZE = 50;
export const WORDS: readonly string[] = words.split(" ");
const raw = Int8Array.from(atob(base64), (c) => c.charCodeAt(0));
const unit = (v: Vec): number[] => {
  const n = norm(v);
  return v.map((x) => x / n);
};
const TABLE: ReadonlyMap<string, Vec> = new Map(WORDS.map((w, i) => [w, unit([...raw.subarray(i * SIZE, (i + 1) * SIZE)])]));

export const has = (w: string) => TABLE.has(w);
export const vec = (w: string): Vec => {
  const v = TABLE.get(w);
  if (!v) throw new Error(`no vector for "${w}"`);
  return v;
};
export const minus = (a: Vec, b: Vec) => a.map((x, i) => x - b[i]!);
export const plus = (a: Vec, b: Vec) => a.map((x, i) => x + b[i]!);

/** The words whose vectors point most nearly the same way as `v`. */
export function closest(v: Vec, n: number, skip: readonly string[] = []): Near[] {
  const u = unit(v);
  return WORDS.filter((w) => !skip.includes(w))
    .map((word) => ({ word, score: dot(u, vec(word)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

/** a is to b as c is to what? The answer is the word closest to b - a + c. */
export const analogy = (a: string, b: string, c: string) => plus(minus(vec(b), vec(a)), vec(c));

/** A flat drawing: a at the origin, a to b along x, and c somewhere above. `at` places any vector on that plane. */
export function plane(a: string, b: string, c: string) {
  const o = vec(a);
  const x = unit(minus(vec(b), o));
  const side = minus(vec(c), o);
  const y = unit(minus(side, x.map((k) => k * dot(side, x))));
  return (v: Vec): readonly [number, number] => {
    const d = minus(v, o);
    return [dot(d, x), dot(d, y)];
  };
}

/** Where a word falls between two opposite words, from -1 (all `low`) to 1 (all `high`). */
export const lean = (word: string, low: string, high: string) => dot(vec(word), unit(minus(vec(high), vec(low))));
