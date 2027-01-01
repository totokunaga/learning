import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Why do tree-based models still outperform deep learning on tabular data?",
    by: { en: "Grinsztajn, Oyallon, and Varoquaux", ja: "Grinsztajn、Oyallon、Varoquaux" },
    year: 2022,
    url: "https://arxiv.org/abs/2207.08815",
    why: {
      en: "Figure 2 compares tree ensembles such as XGBoost and random forests with deep networks on tables that mix numbers and categories. Follow the lines as the search for good settings goes on, and see which ones stay on top.",
      ja: "図2では、XGBoostやランダムフォレストなどの木のアンサンブルと深層ネットワークを、数値とカテゴリが混じった表で比べています。よい設定の探索が進むにつれて、どの線が上に残るかを追ってみましょう。",
    },
  },
];
