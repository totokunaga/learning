import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Efficient Memory Management for Large Language Model Serving with PagedAttention",
    by: { en: "Kwon and others", ja: "Kwonほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2309.06180",
    why: {
      en: "Figure 3 shows the three ways a reserved block wastes memory, and Figure 2 measures them: in earlier systems, only 20.4% to 38.2% of the cache held real tokens.",
      ja: "図3は、あらかじめ確保した領域がメモリを無駄にする3つの形を示し、図2はそれを測ったものです。それまでのシステムでは、キャッシュのうち実際のトークンに使われていたのは20.4%から38.2%だけでした。",
    },
  },
  {
    work: "Fast Inference from Transformers via Speculative Decoding",
    by: { en: "Leviathan, Kalman, and Matias", ja: "Leviathan、Kalman、Matias" },
    year: 2022,
    url: "https://arxiv.org/abs/2211.17192",
    why: {
      en: "Figure 1 colors each drafted token as accepted, rejected, or replaced, as the last stage above does, and Algorithm 1 is the whole method in a few lines.",
      ja: "図1では、上の最後のステージと同じように、提案されたトークンが、受け入れ、却下、置き換えに色分けされています。アルゴリズム1には、この方法の全体が数行にまとめられています。",
    },
  },
  {
    work: "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints",
    by: { en: "Ainslie and others", ja: "Ainslieほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2305.13245",
    why: {
      en: "Figure 2 draws 8 query heads with 8, 4, and 1 heads of keys and values, and Section 2.2 builds a grouped model from a finished one by averaging the key and value heads of each group.",
      ja: "図2では、8個のクエリのヘッドに対して、キーとバリューのヘッドが8個、4個、1個の場合が並んでいます。2.2節では、学習済みのモデルから、グループごとにキーとバリューのヘッドを平均して、グループ化したモデルを作ります。",
    },
  },
];
