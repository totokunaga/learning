import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "The Curious Case of Neural Text Degeneration",
    by: { en: "Holtzman and others", ja: "Holtzmanほか" },
    year: 2019,
    url: "https://arxiv.org/abs/1904.09751",
    why: {
      en: "Figure 2 plots each token's probability for beam search text and for human text after the same context. The human text jumps up and down, while the beam search text repeats itself.",
      ja: "図2は、同じ文脈に続く、ビームサーチの文章と人が書いた文章について、トークンごとの確率を描いています。人の文章の確率は上下に跳ねますが、ビームサーチの文章は同じことを繰り返します。",
    },
  },
  {
    work: "On NMT Search Errors and Model Errors: Cat Got Your Tongue?",
    by: { en: "Stahlberg and Byrne", ja: "Stahlberg、Byrne" },
    year: 2019,
    url: "https://arxiv.org/abs/1908.10090",
    why: {
      en: "Table 1 is the callout's experiment: with exact search, the most likely translation is often the empty one, so both the length of the translations and their BLEU score collapse.",
      ja: "表1は、コラムで紹介した実験です。厳密に探索すると、確率がいちばん高い訳はしばしば空の訳になるので、訳の長さもBLEUの点数も大きく下がります。",
    },
  },
];
