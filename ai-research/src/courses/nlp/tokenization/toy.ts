import type { Bi } from "../../../i18n";
import type { Word } from "./bpe";

const word = (w: string, count: number): Word => ({ symbols: [...w], count });

/** A made-up text of a few words, each with how often it appears. */
export const TOY: Bi<readonly Word[]> = {
  en: [word("low", 9), word("wide", 8), word("new", 4), word("newest", 6), word("long", 2), word("longest", 5)],
  ja: [word("食べる", 5), word("食べました", 6), word("走る", 4), word("走りました", 3), word("見る", 4), word("見ました", 5)],
};
/** Words that are not in the text. */
export const UNSEEN: Bi<readonly string[]> = { en: ["lowest", "widest"], ja: ["着ました", "食べて"] };
