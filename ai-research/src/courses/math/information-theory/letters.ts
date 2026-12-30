import { mean } from "../../../lib/math";
import { surprise } from "./questions";

export type Reach = 0 | 1 | 2 | 3;
export type LetterModel = { alphabet: readonly string[]; counts: ReadonlyMap<string, ReadonlyMap<string, number>> };

/** Counts which letter followed each group of 0 to 3 letters. This is the whole training. */
export function train(text: string): LetterModel {
  const counts = new Map<string, Map<string, number>>();
  const chars = [...text];
  chars.forEach((c, i) => {
    for (let k = 0; k <= Math.min(3, i); k++) {
      const seen = chars.slice(i - k, i).join("");
      const row = counts.get(seen) ?? counts.set(seen, new Map()).get(seen)!;
      row.set(c, (row.get(c) ?? 0) + 1);
    }
  });
  return { alphabet: [...new Set(chars)].sort(), counts };
}

/**
 * The probability of the next letter after `seen`. A longer context has fewer examples, so each prediction is mixed
 * with the one from a context that is one letter shorter, down to "every letter is equally likely".
 */
export function chance(m: LetterModel, seen: string, next: string): number {
  const shorter = seen === "" ? 1 / m.alphabet.length : chance(m, [...seen].slice(1).join(""), next);
  const row = m.counts.get(seen);
  if (!row) return shorter;
  let total = 0;
  for (const n of row.values()) total += n;
  return ((row.get(next) ?? 0) + shorter) / (total + 1);
}

export type Read = {
  letter: string;
  seen: string;
  p: number;
  bits: number;
  /** The average surprise up to and including this letter. */
  average: number;
};
export function read(m: LetterModel, text: string, reach: Reach): Read[] {
  const chars = [...text];
  const bits: number[] = [];
  return chars.map((letter, i) => {
    const seen = chars.slice(Math.max(0, i - reach), i).join("");
    const p = chance(m, seen, letter);
    bits.push(surprise(p));
    return { letter, seen, p, bits: bits.at(-1)!, average: mean(bits) };
  });
}

export const guesses = (m: LetterModel, seen: string) => m.alphabet.map((letter) => ({ letter, p: chance(m, seen, letter) })).sort((a, b) => b.p - a.p);
export const perplexity = (bits: number) => 2 ** bits;
