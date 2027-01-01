import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Scaling Laws for Neural Language Models",
    by: { en: "Kaplan and others", ja: "Kaplanほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2001.08361",
    why: {
      en: "Figure 1 is this page's first section in three panels, all on log-log axes. The right panel prints the law with the exponent 0.076 used here.",
      ja: "図1は、このページの最初の節を3つのグラフにまとめたもので、どれも両対数の軸です。右のグラフには、このページで使った指数0.076の法則が書き込まれています。",
    },
  },
  {
    work: "Are Emergent Abilities of Large Language Models a Mirage?",
    by: { en: "Schaeffer, Miranda, and Koyejo", ja: "Schaeffer、Miranda、Koyejo" },
    year: 2023,
    url: "https://arxiv.org/abs/2304.15004",
    why: {
      en: "Figure 2 builds the argument of the last stage in six panels: the same smooth gain per token looks sudden under exact match and smooth under token edit distance.",
      ja: "図2は、最後のステージの議論を6つのグラフで組み立てています。トークンごとの同じなめらかな上達が、完全一致では突然に見え、トークンの編集距離ではなめらかに見えます。",
    },
  },
  {
    work: "Tensor Programs V: Tuning Large Neural Networks via Zero-Shot Hyperparameter Transfer",
    by: { en: "Yang, Hu, and others", ja: "Yang、Huほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2203.03466",
    why: {
      en: "Figure 1 puts the usual setup beside μP. On the left, the best learning rate moves as the width grows from 128 to 8,192, and on the right it stays in place.",
      ja: "図1は、ふつうの設定とμPを並べています。左では、幅が128から8,192に広がるにつれて最適な学習率が動き、右では同じ場所にとどまります。",
    },
  },
];
