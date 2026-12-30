import { matmul, type Mat } from "../../../lib/math";
import type { Bi } from "../../../i18n";
import { attend, type Attended } from "./attend";

export type Mood = "hungry" | "happy";
export type HeadName = "who" | "how";
type Kind = "noun" | "verb" | "pronoun" | "state" | "other";
/** Hand-made vectors: noun, verb, pronoun, state of someone, and whether that state is good (1) or bad (-1). */
const VECTOR: Readonly<Record<Kind, readonly number[]>> = { noun: [1, 0, 0, 0, 0], verb: [0, 1, 0, 0, 0], pronoun: [0, 0, 1, 0, 0], state: [0, 0, 0, 1, 0], other: [0, 0, 0, 0, 0] };
const KINDS: Bi<readonly Kind[]> = {
  en: ["other", "noun", "verb", "other", "pronoun", "other", "state"],
  ja: ["noun", "other", "verb", "other", "pronoun", "other", "state"],
};
const LAST: Readonly<Record<Mood, Bi>> = { hungry: { en: "hungry", ja: "空腹だ" }, happy: { en: "happy", ja: "上機嫌だ" } };
const START: Bi<readonly string[]> = { en: ["the", "girl", "ran", "because", "she", "was"], ja: ["少女", "は", "走った", "。", "彼女", "は"] };
export const wordsOf = (mood: Mood, lang: "en" | "ja") => [...START[lang], LAST[mood][lang]];

type Weights = { q: Mat; k: Mat; v: Mat };
/** Hand-made too. Head "who": verbs and pronouns ask for a noun. Head "how": nouns and pronouns ask for a state. */
const HEADS: Readonly<Record<HeadName, Weights>> = {
  who: {
    q: [[0, 0, 0, 0], [3, 0, 0, 0], [3, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    k: [[3, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    v: [[1, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
  },
  how: {
    q: [[0, 3, 0, 0], [0, 0, 0, 0], [0, 3, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    k: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 3, 0, 0], [0, 0, 0, 0]],
    v: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 1]],
  },
};

export function runHead(head: HeadName, mood: Mood, lang: "en" | "ja", causal: boolean): Attended {
  const x = KINDS[lang].map((k) => (k === "state" ? [0, 0, 0, 1, mood === "happy" ? 1 : -1] : VECTOR[k]));
  const w = HEADS[head];
  return attend(matmul(x, w.q), matmul(x, w.k), matmul(x, w.v), { causal });
}

/** Whether a word asks anything in this head, that is, whether its query is not all zeros. */
export const asks = (head: HeadName, lang: "en" | "ja", row: number) => matmul([VECTOR[KINDS[lang][row]!]], HEADS[head].q)[0]!.some((x) => x !== 0);

/** Which rows of the output change when only the last word changes. */
export function rowsThatChange(head: HeadName, lang: "en" | "ja", causal: boolean): boolean[] {
  const [a, b] = [runHead(head, "hungry", lang, causal).out, runHead(head, "happy", lang, causal).out];
  return a.map((row, i) => row.some((x, j) => Math.abs(x - b[i]![j]!) > 1e-9));
}
