import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "PaLM: Scaling Language Modeling with Pathways",
    by: { en: "Chowdhery and others", ja: "Chowdheryほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2204.02311",
    why: {
      en: "Appendix B works out two MFUs by hand with this page's formula, 29.7% for Megatron-Turing NLG and 45.7% for PaLM, and then adds the attention term that this page leaves out.",
      ja: "付録Bでは、このページの式を使って、Megatron-Turing NLGの29.7%とPaLMの45.7%という2つのMFUを手で計算しています。さらに、このページでは省いたアテンションの項も加えています。",
    },
  },
  {
    work: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness",
    by: { en: "Dao and others", ja: "Daoほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2205.14135",
    why: {
      en: "The right side of Figure 1 is a profile of attention in GPT-2: the two matrix multiplies take a small part of the time and the element-wise mask, softmax, and dropout take most of it, until one fused kernel replaces them all.",
      ja: "図1の右側は、GPT-2のアテンションのプロファイルです。2つの行列の積は時間のごく一部で、ほとんどはマスク、ソフトマックス、ドロップアウトという要素ごとの計算が占めていますが、それらを1つに融合したカーネルに置き換えると、時間は大きく縮みます。",
    },
  },
];
