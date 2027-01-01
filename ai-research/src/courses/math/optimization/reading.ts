import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Why Momentum Really Works",
    by: { en: "Gabriel Goh", ja: "Gabriel Goh" },
    year: 2017,
    url: "https://distill.pub/2017/momentum/",
    why: {
      en: "The figure under \"Decomposing the Error\" splits a loss into three directions with eigenvalues 0.01, 0.1, and 1, so move its step size from 1 toward 2 and see which direction sets the pace.",
      ja: "「誤差の分解（Decomposing the Error）」という見出しの下の図は、損失を、固有値が0.01、0.1、1の3つの方向に分けています。ステップ幅を1から2に向けて動かし、どの方向が全体の進みを決めているかを見てみましょう。",
    },
  },
  {
    work: "Adam: A Method for Stochastic Optimization",
    by: { en: "Kingma and Ba", ja: "Kingma、Ba" },
    year: 2014,
    url: "https://arxiv.org/abs/1412.6980",
    why: {
      en: "Algorithm 1 fits the whole method in a few lines, so find the two lines that correct m and v for starting at 0.",
      ja: "アルゴリズム1には、手法の全体が数行で書かれています。mとvが0から始まることを補正している2行を探してみましょう。",
    },
  },
];
