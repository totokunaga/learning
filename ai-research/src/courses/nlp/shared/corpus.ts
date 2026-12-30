import type { Bi } from "../../../i18n";
import alice from "./alice.txt?raw";
import toshishun from "./toshishun.txt?raw";

/**
 * Two books whose copyright has ended. English: "Alice's Adventures in Wonderland" (1865), chapters 1 to 6, from Project
 * Gutenberg. Japanese: 杜子春 (1920), the whole story, from Aozora Bunko. One paragraph per line. The Japanese is
 * split into words by `scripts/aozora.ts` with `Intl.Segmenter`, so some cuts are finer than a person would make.
 */
export const BOOK: Bi = { en: alice, ja: toshishun };

const EN = /[a-zù]+(?:'[a-z]+)*|[.,!?;:"()-]/g;
/** Words and punctuation marks, in order. English is made lower case. */
export const pieces: Bi<(text: string) => string[]> = {
  en: (text) => text.toLowerCase().match(EN) ?? [],
  ja: (text) => text.split(/\s+/).filter(Boolean),
};
const WORD = /[\p{L}\p{N}]/u;
export const isWord = (piece: string) => WORD.test(piece);

/** Joins pieces into text a person would write. */
export const join: Bi<(pieces: readonly string[]) => string> = {
  en: (p) => p.join(" ").replace(/ ([.,!?;:)])/g, "$1").replace(/\( /g, "("),
  ja: (p) => p.join(""),
};

/** Without spaces, as a Japanese reader sees it. */
export const plainBook: Bi = { en: alice, ja: toshishun.replaceAll(" ", "") };
