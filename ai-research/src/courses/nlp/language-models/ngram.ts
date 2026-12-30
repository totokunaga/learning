import { sampleIndex } from "../../../lib/math";

type Seen = { total: number; next: Map<string, number> };
/** For each context, the words that followed it and how often. `tables[k]` holds contexts of k words. */
export type NGrams = { order: number; tables: readonly ReadonlyMap<string, Readonly<Seen>>[]; words: number };
const key = (words: readonly string[]) => words.join("\u0001");

/** An n-gram model of `order` n looks at the n - 1 words before. It keeps the shorter contexts too. */
export function countNGrams(text: readonly string[], order: number): NGrams {
  const tables = Array.from({ length: order }, () => new Map<string, Seen>());
  text.forEach((word, i) => {
    for (let k = 0; k < order && k <= i; k++) {
      const c = key(text.slice(i - k, i));
      let seen = tables[k]!.get(c);
      if (!seen) tables[k]!.set(c, (seen = { total: 0, next: new Map() }));
      seen.total++;
      seen.next.set(word, (seen.next.get(word) ?? 0) + 1);
    }
  });
  return { order, tables, words: tables[0]!.get("")?.next.size ?? 0 };
}

export type Next = { word: string; count: number; p: number };
const lookUp = (model: NGrams, history: readonly string[], k: number) => model.tables[k]!.get(key(history.slice(history.length - k)));

/** The words that followed the last n - 1 words, from the most common. Empty when the context never appeared. */
export function follow(model: NGrams, history: readonly string[]): Next[] {
  const seen = lookUp(model, history, Math.min(model.order - 1, history.length));
  if (!seen) return [];
  return [...seen.next].map(([word, count]) => ({ word, count, p: count / seen.total })).sort((a, b) => b.count - a.count);
}

/** Writes `length` more words, each drawn from the counts. Stops if the last context only appeared at the end. */
export function write(model: NGrams, start: readonly string[], length: number, rand: () => number): string[] {
  const out = [...start];
  while (out.length < start.length + length) {
    const next = follow(model, out);
    if (!next.length) break;
    out.push(next[sampleIndex(next.map((n) => n.p), rand)]!.word);
  }
  return out;
}

/** For each word of `text`, the length of the longest stretch around it that stands word for word in `source`. */
export function copiedRuns(text: readonly string[], source: readonly string[]): number[] {
  const at = new Map<string, number[]>();
  source.forEach((w, i) => at.set(w, [...(at.get(w) ?? []), i]));
  const best = text.map(() => 1);
  for (let i = 0; i < text.length; i++) {
    let run = 0;
    for (const s of at.get(text[i]!) ?? []) {
      let n = 0;
      while (i + n < text.length && s + n < source.length && text[i + n] === source[s + n]) n++;
      run = Math.max(run, n);
    }
    for (let j = i; j < i + run; j++) best[j] = Math.max(best[j]!, run);
  }
  return best;
}

/** Share of contexts of n - 1 words that were followed by only one word in the whole text. */
export function onlyOneChoice(model: NGrams): number {
  const table = [...model.tables[model.order - 1]!.values()];
  return table.filter((m) => m.next.size === 1).length / table.length;
}

/**
 * The chance of `word` after `history`. Without smoothing it is the share in the counts, so an unseen word gets 0. With
 * smoothing (Witten and Bell, 1991) each context mixes its own share with the answer of the next shorter context, and
 * trusts itself more the more often it was seen. The shortest context mixes with an equal chance for every word.
 */
export function chance(model: NGrams, history: readonly string[], word: string, smooth: boolean): number {
  if (!smooth) {
    const seen = lookUp(model, history, Math.min(model.order - 1, history.length));
    return seen ? (seen.next.get(word) ?? 0) / seen.total : 0;
  }
  let p = 1 / (model.words + 1);
  for (let k = 0; k <= Math.min(model.order - 1, history.length); k++) {
    const seen = lookUp(model, history, k);
    if (!seen) break;
    p = ((seen.next.get(word) ?? 0) + seen.next.size * p) / (seen.total + seen.next.size);
  }
  return p;
}

/** The perplexity of the model on a text. Infinite if any word got a chance of 0. */
export function perplexityOf(model: NGrams, text: readonly string[], smooth: boolean): number {
  let bits = 0;
  text.forEach((w, i) => {
    bits -= Math.log2(chance(model, text.slice(Math.max(0, i - model.order), i), w, smooth));
  });
  return 2 ** (bits / text.length);
}
