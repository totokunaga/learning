import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Attention Is All You Need",
    by: { en: "Vaswani and others", ja: "Vaswaniほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1706.03762",
    why: {
      en: "Figure 1 is the first Transformer, with the encoder on the left and the decoder on the right. Its \"Add & Norm\" boxes put the norm after each addition, the design that pre-norm replaced.",
      ja: "図1は最初のTransformerで、左がエンコーダ、右がデコーダです。「Add & Norm」の箱は、足し算のあとに正規化を置いています。これが、のちにPre-Normに置き換えられた設計です。",
    },
  },
  {
    work: "A Mathematical Framework for Transformer Circuits",
    by: { en: "Elhage and others", ja: "Elhageほか" },
    year: 2021,
    url: "https://transformer-circuits.pub/2021/framework/index.html",
    why: {
      en: "The section \"High-Level Architecture\" draws the residual stream of this page, where every part reads from the stream and adds its result back.",
      ja: "「High-Level Architecture」の節には、このページの残差ストリームの図があります。どの部品も、ストリームから読み、結果をそこへ足し戻しています。",
    },
  },
  {
    work: "On Layer Normalization in the Transformer Architecture",
    by: { en: "Xiong and others", ja: "Xiongほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2002.04745",
    why: {
      en: "Figure 1 puts the two places for the norm side by side. Figure 3 shows the sizes of the gradients per layer that make the older design need a warm-up.",
      ja: "図1は、正規化を置く2つの場所を並べています。図3は、層ごとの勾配の大きさを示していて、古い設計にウォームアップが必要になる理由がわかります。",
    },
  },
];
