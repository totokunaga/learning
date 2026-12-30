type Lang = "en" | "ja";
export type Family = "encoder" | "decoder" | "both";
const TEXT = { en: ["the", "cat", "sleeps", "here"], ja: ["猫", "が", "ここで", "眠る"] };
/** For a translator: the original, then the translation. */
const PAIR = { en: { from: ["the", "cat", "sleeps"], to: ["le", "chat", "dort"] }, ja: { from: ["猫", "が", "眠る"], to: ["the", "cat", "sleeps"] } };

/** The tokens in a row. The first `split` of them go to the encoder. */
export const SIDES: Readonly<Record<Family, (lang: Lang) => { words: readonly string[]; split: number }>> = {
  encoder: (l) => ({ words: TEXT[l], split: TEXT[l].length }),
  decoder: (l) => ({ words: TEXT[l], split: 0 }),
  both: (l) => ({ words: [...PAIR[l].from, ...PAIR[l].to], split: PAIR[l].from.length }),
};
/** Whether token `i` may read token `j`. An encoder reads both ways, a decoder reads the encoder and what came before. */
export const canRead = (family: Family, split: number, i: number, j: number) => (family === "decoder" || i >= split ? j <= i : j < split);
