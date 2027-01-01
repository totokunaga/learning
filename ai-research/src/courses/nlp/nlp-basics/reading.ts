import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "The Winograd Schema Challenge",
    by: { en: "Levesque, Davis, and Morgenstern", ja: "Levesque、Davis、Morgenstern" },
    year: 2012,
    url: "https://aaai.org/papers/59-4492-the-winograd-schema-challenge/",
    why: {
      en: "The section \"The Winograd Schema Challenge\" lists four features of a good question. The fourth, a special word that flips the answer, is the hidden word of the first stage.",
      ja: "課題そのものを説明する節（The Winograd Schema Challenge）には、よい問題が持つ4つの特徴が挙げられています。4つ目の、答えを変えてしまう特別な単語が、1つ目の実験で隠されていた単語です。",
    },
  },
  {
    work: "Speech and Language Processing",
    by: { en: "Jurafsky and Martin", ja: "Jurafsky、Martin" },
    year: 2026,
    url: "https://web.stanford.edu/~jurafsky/slp3/",
    why: {
      en: "In chapter 2, \"Words and Tokens\", of the August 2026 draft, Figure 2.2 shows the vocabulary of a large collection of books still growing, roughly with the square root of its length.",
      ja: "2026年8月版の草稿の2章「単語とトークン」（Words and Tokens）にある図2.2は、大量の本を集めても語彙が増え続け、その増え方が長さの平方根に近いことを示しています。",
    },
  },
];
