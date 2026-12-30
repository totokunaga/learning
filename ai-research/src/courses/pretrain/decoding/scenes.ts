import type { Lang } from "../../../i18n";
import type { WordModel } from "./lm";

/** The two words a demo starts from, in the book's own language. They are the data the demos run on. */
export type Pick = "a" | "b" | "c";
export type Starts = Readonly<Record<Lang, Readonly<Record<Pick, readonly string[]>>>>;

/** For shaping: one context where the model is sure, one with many good choices, and one where it is unsure. */
export const SHAPE_STARTS: Starts = {
  en: { a: ["oh", "dear"], b: ["said", "the"], c: ["it", "was"] },
  ja: { a: ["大金", "持"], b: ["お前", "は"], c: ["杜子春", "は"] },
};

/** For the beam tree: contexts where a wider beam finds a more likely five-word text than greedy decoding. */
export const TREE_STARTS: Starts = {
  en: { a: ["alice", "was"], b: ["it", "was"], c: ["the", "queen"] },
  ja: { a: ["老人", "は"], b: ["杜子春", "は"], c: ["杜子春", "の"] },
};

/** For long texts: the first two words of paragraphs held out from the counts. */
export const LONG_STARTS: Starts = {
  en: { a: ["poor", "alice"], b: ["the", "next"], c: ["she", "stretched"] },
  ja: { a: ["杜子春", "は"], b: ["虎", "と"], c: ["鬼", "ども"] },
};

/** The rest of the first held-out paragraph that starts with `start`, after those two words. */
export function heldOutAfter(m: WordModel, start: readonly string[]): readonly string[] {
  const p = m.heldOut.find((p) => start.every((w, i) => p[i] === w));
  if (!p) throw new Error(`No held-out paragraph starts with ${start.join(" ")}`);
  return p.slice(start.length);
}
