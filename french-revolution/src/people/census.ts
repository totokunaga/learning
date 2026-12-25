import type { Span } from "./mentions";

/** A capitalized run of words that may name someone, such as "Jean-Jacques Rousseau" or "Duke of Brunswick". */
export type NameSpan = Span & { readonly text: string };

/** A capitalized word. It may open with a French elision, as d'Alembert does, and end in an English possessive. */
const CAP = String.raw`(?:[dl]['’])?\p{Lu}[\p{L}\p{M}]*(?:['’-]\p{L}[\p{L}\p{M}]*)*`;
/** Small words that a name or a title holds between capitalized words: "Duke of Brunswick", "Loménie de Brienne". */
const LINKS = new Set(["de", "du", "des", "la", "le", "les", "of", "the", "von", "van", "der"]);
const SPAN = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{N}'’-])${CAP}(?:\s+(?:(?:${[...LINKS].join("|")})\s+)*${CAP})*(?![\p{L}\p{M}\p{N}])`,
  "gu",
);
const WORD = /(?<![\p{L}\p{M}'’-])[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu;
const ROMAN = /^[IVXLCDM]+$/;

const possessive = (word: string) => word.replace(/['’]s$/, "");

/** Month and weekday names, which English always capitalizes. */
const CALENDAR = new Set([
  ...Array.from({ length: 12 }, (_, m) => new Date(2001, m, 1).toLocaleString("en", { month: "long" })),
  ...Array.from({ length: 7 }, (_, d) => new Date(2001, 0, 1 + d).toLocaleString("en", { weekday: "long" })),
]);

/** A word and the forms it may come from by an English ending: "Pamphlets" from "pamphlet", "Facing" from "face". */
function stems(word: string): string[] {
  const w = word.toLowerCase();
  const out = [w];
  if (w.endsWith("s")) out.push(w.slice(0, -1));
  if (w.endsWith("es")) out.push(w.slice(0, -2), `${w.slice(0, -2)}is`);
  if (w.endsWith("ies")) out.push(`${w.slice(0, -3)}y`);
  if (w.endsWith("ed")) out.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("ing")) out.push(w.slice(0, -3), `${w.slice(0, -3)}e`);
  return out;
}

/** Every word that `texts` write in lowercase. A capitalized word among them is ordinary English, such as "The" or "Assembly". */
export function vocabulary(texts: Iterable<string>): ReadonlySet<string> {
  const out = new Set<string>();
  for (const text of texts) for (const [w] of text.matchAll(WORD)) if (w === w.toLowerCase()) out.add(possessive(w));
  return out;
}

/**
 * The capitalized runs in English `text` that hold a word nothing accounts for, without the ordinary words at either
 * end. A word is accounted for when a match of `known` holds all of it, when it is ordinary English by `vocab`, when it
 * names a month or a day, or when it has no lowercase letter, as an acronym does. A Roman numeral after a name is part
 * of the name, so the numeral in "Louis XV" counts only if `known` holds it.
 *
 * A name spelled like a word the course writes in lowercase, such as Hunt, passes unseen.
 */
export function unknownNames(text: string, known: RegExp, vocab: ReadonlySet<string>): NameSpan[] {
  const covered = [...text.matchAll(known)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  const out: NameSpan[] = [];
  for (const span of text.matchAll(SPAN)) {
    let named = false;
    const words = [...span[0].matchAll(/\S+/g)].map((w) => {
      const start = span.index + w.index;
      const core = possessive(w[0]);
      const ordinary = LINKS.has(core) || stems(core).some((s) => vocab.has(s)) || CALENDAR.has(core.replace(/s$/, ""));
      const acronym = !/\p{Ll}/u.test(core) && !(named && ROMAN.test(core));
      const isKnown = covered.some((c) => c.start <= start && start + core.length <= c.end);
      named = !ordinary && !acronym;
      return { start, end: start + w[0].length, ordinary, ok: ordinary || acronym || isKnown };
    });
    if (words.every((w) => w.ok)) continue;
    const kept = words.filter((w) => !w.ordinary);
    const { start } = kept[0]!;
    const { end } = kept[kept.length - 1]!;
    out.push({ text: text.slice(start, end).replace(/\s+/g, " "), start, end });
  }
  return out;
}
