import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Attention Is All You Need",
    by: { en: "Vaswani and others", ja: "Vaswaniほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1706.03762",
    why: {
      en: "Section 3.2 is this whole page in two pages. Find the sentence that explains the division by the square root.",
      ja: "3.2節の約2ページに、このページの内容が詰まっています。平方根で割る理由を説明している文を探してみましょう。",
    },
  },
  {
    work: "Neural Machine Translation by Jointly Learning to Align and Translate",
    by: { en: "Bahdanau, Cho, and Bengio", ja: "Bahdanau、Cho、Bengio" },
    year: 2014,
    url: "https://arxiv.org/abs/1409.0473",
    why: {
      en: "Figure 3 shows which French word looked at which English word. Look for the place where the order of the words flips.",
      ja: "図3は、フランス語の各単語が、英語のどの単語を見たかを示しています。語順が入れ替わっているところを探してみましょう。",
    },
  },
];
