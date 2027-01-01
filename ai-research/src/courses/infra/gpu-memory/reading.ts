import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Reducing Activation Recomputation in Large Transformer Models",
    by: { en: "Korthikanti and others", ja: "Korthikantiほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2205.05198",
    why: {
      en: "Section 4.1 adds up this page's formula piece by piece, 11sbh + 5as²b for attention, 19sbh for the MLP, and 4sbh for the two layer norms, and Table 2 shows what each later trick removes.",
      ja: "4.1節では、このページの式を部品ごとに足し上げています。アテンションが 11sbh + 5as²b、MLPが 19sbh、2つのレイヤー正規化が 4sbh です。表2を見ると、その後の工夫がそれぞれどの部分を減らすかがわかります。",
    },
  },
  {
    work: "Training Deep Nets with Sublinear Memory Cost",
    by: { en: "Chen, Xu, Zhang, and Guestrin", ja: "Chen、Xu、Zhang、Guestrin" },
    year: 2016,
    url: "https://arxiv.org/abs/1604.06174",
    why: {
      en: "Algorithm 1 is the checkpoint stage above as pseudocode, and Section 4.3 finds the best spacing, √n layers, by adding the memory inside one segment to the memory of the checkpoints.",
      ja: "アルゴリズム1は、上のチェックポイントのステージを疑似コードにしたものです。4.3節では、1つの区間の中で使うメモリとチェックポイントのメモリを足し合わせて、いちばんよい間隔が√n層であることを導いています。",
    },
  },
  {
    work: "Mixed Precision Training",
    by: { en: "Micikevicius and others", ja: "Micikeviciusほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1710.03740",
    why: {
      en: "Figure 1 draws one training step of a layer, with 16-bit weights and gradients beside the 32-bit master weights, and Section 3.1 explains why that copy is worth its 4 bytes: in 16 bits, updates smaller than 2⁻²⁴ become 0.",
      ja: "図1は、1つの層の学習の1ステップを描いたもので、16ビットの重みと勾配の横に、32ビットのマスターの重みがあります。3.1節では、このコピーに4バイトを払う理由が説明されています。16ビットでは、2⁻²⁴より小さな更新が0になってしまうからです。",
    },
  },
];
