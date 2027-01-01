import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer",
    by: { en: "Shazeer and others", ja: "Shazeerほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1701.06538",
    why: {
      en: "Figure 1 is the router and the experts of the first stage, placed between two layers of an LSTM. Section 4 describes expert collapse and the extra loss against it.",
      ja: "図1は、1つ目の実験のルーターとエキスパートを、LSTMの2つの層の間に置いたものです。4節では、エキスパートの崩壊と、それを防ぐ追加の損失を説明しています。",
    },
  },
  {
    work: "Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity",
    by: { en: "Fedus, Zoph, and Shazeer", ja: "Fedus、Zoph、Shazeer" },
    year: 2021,
    url: "https://arxiv.org/abs/2101.03961",
    why: {
      en: "Figure 3 shows expert capacity at work. Tokens beyond the limit of an expert overflow and skip the layer.",
      ja: "図3は、エキスパート容量の働きを示しています。エキスパートの上限を超えたトークンはあふれて、その層を飛ばします。",
    },
  },
  {
    work: "Mixtral of Experts",
    by: { en: "Jiang and others", ja: "Jiangほか" },
    year: 2024,
    url: "https://arxiv.org/abs/2401.04088",
    why: {
      en: "Figure 7 is the surprise in the first callout: arXiv papers, biology, and philosophy send their tokens to nearly the same experts.",
      ja: "図7は、最初の囲みで紹介した意外な結果です。arXivの論文も、生物学も、哲学も、ほぼ同じエキスパートにトークンを送っています。",
    },
  },
];
