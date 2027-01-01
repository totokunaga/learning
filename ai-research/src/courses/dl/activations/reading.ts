import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Understanding the difficulty of training deep feedforward neural networks",
    by: { en: "Glorot and Bengio", ja: "Glorot、Bengio" },
    year: 2010,
    url: "https://proceedings.mlr.press/v9/glorot10a.html",
    why: {
      en: "Figure 6 is the signal stage measured in a real network with tanh. With the old starting weights the values pile up at 0 in the later layers, and with the normalized start they do not.",
      ja: "図6は、信号の実験と同じことを、tanhを使った本物のネットワークで測ったものです。昔ながらの初期値では、あとの層ほど値が0に集まってしまいますが、正規化した初期値ではそうなりません。",
    },
  },
  {
    work: "Layer Normalization",
    by: { en: "Ba, Kiros, and Hinton", ja: "Ba、Kiros、Hinton" },
    year: 2016,
    url: "https://arxiv.org/abs/1607.06450",
    why: {
      en: "The last column of Table 1 is the test of the third stage. Scale one example, and layer normalization gives the same result, while batch normalization does not.",
      ja: "表1のいちばん右の列は、3つ目の実験と同じテストです。1つの例だけを何倍かにしても、レイヤー正規化の結果は変わりませんが、バッチ正規化の結果は変わります。",
    },
  },
];
