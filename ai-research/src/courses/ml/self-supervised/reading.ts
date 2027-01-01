import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
    by: { en: "Devlin and others", ja: "Devlinほか" },
    year: 2018,
    url: "https://arxiv.org/abs/1810.04805",
    why: {
      en: "Section 3.1 explains the hidden-word task behind the 15% on this page. Find the rule for what a chosen token becomes, and the reason the authors give for not always using [MASK].",
      ja: "3.1節では、このページの15%の背後にある、単語を隠す課題を説明しています。選ばれたトークンを何に置き換えるかの規則と、いつも[MASK]にするわけではない理由を探してみましょう。",
    },
  },
  {
    work: "A Simple Framework for Contrastive Learning of Visual Representations",
    by: { en: "Chen and others", ja: "Chenほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2002.05709",
    why: {
      en: "Figure 6 shows the color shortcut from this page. Compare the pixel histograms of crops from one photo without color distortion and with it.",
      ja: "図6は、このページで見た色の近道を示しています。同じ写真から切り抜いた画像の画素の分布を、色をゆがめない場合とゆがめた場合で比べてみましょう。",
    },
  },
];
