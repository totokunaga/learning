import type { Bi } from "./i18n";

/** Definitions for terms a lesson uses before any lesson has explained them. Show one with `<Term def={GLOSSARY.x}>`. */
export const GLOSSARY = {
  livre: {
    en: "The French unit of money, worth 20 sous. An unskilled worker in Paris earned about 1 to 1.5 livres a day.",
    ja: "フランスのお金の単位で、1リーヴルは20スーです。パリで特別な技術をもたない労働者は、1日に1〜1.5リーヴルほど稼ぎました。",
  },
} as const satisfies Record<string, Bi>;
