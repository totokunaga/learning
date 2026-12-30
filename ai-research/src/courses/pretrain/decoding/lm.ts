import type { Lang } from "../../../i18n";
import { BOOK, pieces } from "../../nlp/shared/corpus";

/** The token that ends a paragraph. The demo treats each paragraph of the book as one document. */
export const END = "<end>";

type Seen = { total: number; next: Map<number, number> };
/**
 * A word trigram model, as on the n-gram page of the NLP phase, smoothed the same way (Witten and Bell). It is counted
 * on nine paragraphs in ten of the book. The tenth is held out, so the demo can compare the model's text with text it
 * never saw.
 */
export type WordModel = {
  readonly words: readonly string[];
  readonly index: ReadonlyMap<string, number>;
  readonly unigram: Seen;
  readonly bigram: ReadonlyMap<number, Seen>;
  readonly trigram: ReadonlyMap<number, Seen>;
  /** Paragraphs held out from the counts, as tokens, each ending with END. */
  readonly heldOut: readonly (readonly string[])[];
};

/** Every tenth paragraph, counting from the tenth, is held out. */
export const isHeldOut = (paragraph: number) => paragraph % 10 === 9;

const bump = (seen: Seen, id: number) => {
  seen.total++;
  seen.next.set(id, (seen.next.get(id) ?? 0) + 1);
};
const fresh = (): Seen => ({ total: 0, next: new Map() });

export function buildModel(text: string, cut: (paragraph: string) => string[]): WordModel {
  const paragraphs = text
    .split("\n")
    .filter((p) => p.trim())
    .map((p) => [...cut(p), END]);
  const tokens = paragraphs.filter((_, i) => !isHeldOut(i)).flat();
  const index = new Map<string, number>();
  for (const w of tokens) if (!index.has(w)) index.set(w, index.size);
  const v = index.size;
  const ids = tokens.map((w) => index.get(w)!);
  const unigram = fresh();
  const bigram = new Map<number, Seen>();
  const trigram = new Map<number, Seen>();
  ids.forEach((id, i) => {
    bump(unigram, id);
    if (i >= 1) {
      const a = ids[i - 1]!;
      if (!bigram.has(a)) bigram.set(a, fresh());
      bump(bigram.get(a)!, id);
    }
    if (i >= 2) {
      const ab = ids[i - 2]! * v + ids[i - 1]!;
      if (!trigram.has(ab)) trigram.set(ab, fresh());
      bump(trigram.get(ab)!, id);
    }
  });
  return { words: [...index.keys()], index, unigram, bigram, trigram, heldOut: paragraphs.filter((_, i) => isHeldOut(i)) };
}

const cache = new Map<Lang, WordModel>();
/** The model for the book in one language, built once. */
export function modelFor(lang: Lang): WordModel {
  let m = cache.get(lang);
  if (!m) cache.set(lang, (m = buildModel(BOOK[lang], pieces[lang])));
  return m;
}

/** The counts for the last one and two words of `history`, where they were seen. */
function contexts(m: WordModel, history: readonly string[]): Seen[] {
  const out = [m.unigram];
  const b = m.index.get(history[history.length - 1] ?? "");
  const bi = b === undefined ? undefined : m.bigram.get(b);
  if (!bi) return out;
  out.push(bi);
  const a = m.index.get(history[history.length - 2] ?? "");
  const tri = a === undefined ? undefined : m.trigram.get(a * m.words.length + b!);
  if (tri) out.push(tri);
  return out;
}

/**
 * The chance of every word after `history`, in the order of `words`. Each context mixes its own counts with the answer
 * of the next shorter one, and trusts itself more the more often it was seen. The shortest mixes with an equal chance
 * for every word, plus one share kept for a word never seen. So the chances add up to a little under 1.
 */
export function chances(m: WordModel, history: readonly string[]): Float64Array {
  const v = m.words.length;
  const p = new Float64Array(v).fill(1 / (v + 1));
  for (const seen of contexts(m, history)) {
    const types = seen.next.size;
    const keep = types / (seen.total + types);
    for (let i = 0; i < v; i++) p[i]! *= keep;
    for (const [id, c] of seen.next) p[id]! += c / (seen.total + types);
  }
  return p;
}

/** The chance of one word, which may be a word the counts never saw. */
export function chanceOf(m: WordModel, history: readonly string[], word: string): number {
  const id = m.index.get(word);
  let p = 1 / (m.words.length + 1);
  for (const seen of contexts(m, history)) {
    const types = seen.next.size;
    p = ((id === undefined ? 0 : (seen.next.get(id) ?? 0)) + types * p) / (seen.total + types);
  }
  return p;
}

/** The log of every word's chance. They are the logits the decoding rules below work on. */
export function logits(m: WordModel, history: readonly string[]): Float64Array {
  return chances(m, history).map(Math.log);
}

/** Whether `word` ever followed the last two words of `history` in the counts. If not, it comes from the smoothed tail. */
export function followed(m: WordModel, history: readonly string[], word: string): boolean {
  const ctx = contexts(m, history);
  const id = m.index.get(word);
  return ctx.length === 3 && id !== undefined && ctx[2]!.next.has(id);
}
