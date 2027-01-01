import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Decoupled Weight Decay Regularization",
    by: { en: "Loshchilov and Hutter", ja: "Loshchilov、Hutter" },
    year: 2017,
    url: "https://arxiv.org/abs/1711.05101",
    why: {
      en: "Algorithm 2 prints Adam with an L2 penalty and AdamW in one listing. Compare line 6, where the penalty joins the gradient, with line 12, where AdamW subtracts the decay from the weights.",
      ja: "アルゴリズム2には、L2の罰則項をつけたAdamとAdamWが、1つのリストにまとめて書かれています。罰則が勾配に加わる6行目と、AdamWが重みから減衰を直接引く12行目を比べましょう。",
    },
  },
  {
    work: "The Llama 3 Herd of Models",
    by: { en: "Llama Team, AI @ Meta", ja: "MetaのLlamaチーム" },
    year: 2024,
    url: "https://arxiv.org/abs/2407.21783",
    why: {
      en: "Section 3.4.1 gives this page's whole recipe for a 405-billion-parameter model in one paragraph, and Table 5 in Section 3.3.4 sorts the 419 unexpected stops by cause. Which part of the machines failed most?",
      ja: "3.4.1節には、4050億パラメータのモデルでの、このページの手順全体が1段落で書かれています。また、3.3.4節の表5は、予定外の419回の停止を原因ごとに分けています。いちばんよく壊れたのは、機械のどの部分でしょうか？",
    },
  },
];
