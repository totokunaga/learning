import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "RoFormer: Enhanced Transformer with Rotary Position Embedding",
    by: { en: "Su and others", ja: "Suほか" },
    year: 2021,
    url: "https://arxiv.org/abs/2104.09864",
    why: {
      en: "Figure 1 turns each pair of numbers of a query by an angle that grows with the position, like the dials of the second stage.",
      ja: "図1では、2つ目の実験のダイヤルと同じように、クエリの数を2つずつ組にして、位置とともに大きくなる角度だけ回しています。",
    },
  },
  {
    work: "Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation",
    by: { en: "Press, Smith, and Lewis", ja: "Press、Smith、Lewis" },
    year: 2021,
    url: "https://arxiv.org/abs/2108.12409",
    why: {
      en: "Figure 3 is all of ALiBi: a table of penalties that grow with the distance, added to the scores. Figure 1 shows what happens to other methods on texts longer than in training.",
      ja: "図3は、ALiBiのすべてです。距離とともに大きくなる減点の表を、スコアに足しています。図1は、学習のときより長い文章で、ほかの方法がどうなるかを示しています。",
    },
  },
  {
    work: "Extending Context Window of Large Language Models via Positional Interpolation",
    by: { en: "Chen and others", ja: "Chenほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2306.15595",
    why: {
      en: "Figure 1 is the squeeze of the last stage, from 4,096 places into 2,048. Figure 2 shows why scores far outside the trained range can blow up.",
      ja: "図1は、最後の実験と同じように、4,096か所の位置を2,048か所の範囲に押し込んでいます。図2を見ると、学習した範囲から遠く外れた位置で、スコアが極端な値になりうる理由がわかります。",
    },
  },
];
