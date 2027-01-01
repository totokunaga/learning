import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Small-scale proxies for large-scale Transformer training instabilities",
    by: { en: "Wortsman and others", ja: "Wortsmanほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2309.14322",
    why: {
      en: "Figure 1 is the first stage on eight real model sizes: final loss against learning rate. Without qk-layernorm, the paper's name for QK-norm, the loss shoots up once the rate is high enough, and with it the curves stay nearly flat.",
      ja: "図1は、最初のステージを、本物の8つの大きさのモデルで行ったもので、最後の損失を学習率に対して描いています。論文ではQK正規化をqk-layernormと呼んでいます。これがないと学習率が十分に高いところで損失が跳ね上がり、あるとほぼ平らなままです。",
    },
  },
  {
    work: "On the difficulty of training Recurrent Neural Networks",
    by: { en: "Pascanu, Mikolov, and Bengio", ja: "Pascanu、Mikolov、Bengio" },
    year: 2012,
    url: "https://arxiv.org/abs/1211.5063",
    why: {
      en: "Figure 6 draws the steep wall in the loss that makes a gradient explode, with a dashed arrow for the clipped step, and Algorithm 1 is clipping by norm in a few lines.",
      ja: "図6は、勾配を爆発させる損失の急な壁を描き、クリップしたステップを点線の矢印で示しています。アルゴリズム1は、ノルムによるクリッピングを数行で書いたものです。",
    },
  },
];
