import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "A Tutorial on Principal Component Analysis",
    by: { en: "Shlens", ja: "Shlens" },
    year: 2014,
    url: "https://arxiv.org/abs/1404.1100",
    why: {
      en: "Section V finds the best axes as eigenvectors of the covariance matrix, as this page does. Then look at Figure 6 for two data sets where the axes with the most spread are the wrong answer.",
      ja: "V節では、このページと同じように、共分散行列の固有ベクトルとして最良の軸を求めます。そのあと図6で、ばらつきがいちばん大きい軸が正しい答えにならない2つのデータを見てみましょう。",
    },
  },
  {
    work: "SemDeDup: Data-efficient learning at web-scale through semantic deduplication",
    by: { en: "Abbas and others", ja: "Abbasほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2303.09540",
    why: {
      en: "Figure 1(a) draws the method: examples become points, the points are split into clusters, and near-copies are removed only inside each cluster. Part (b) compares training on half of the data with training on all of it.",
      ja: "図1(a)は手法を描いた図です。例を点に変え、点をクラスタに分け、ほぼ同じものは同じクラスタの中でだけ取り除きます。(b)では、データの半分で学習した場合と、すべてで学習した場合を比べています。",
    },
  },
];
