import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "A Mathematical Theory of Communication",
    by: { en: "Claude Shannon", ja: "シャノン" },
    year: 1948,
    url: "https://archive.org/details/bstj27-3-379",
    why: {
      en: "Fig. 6 in Section 6 splits one choice among three into two smaller choices, like the branches of the first stage, so check that the two sides of the equation under it give the same number of bits.",
      ja: "6節の図6は、3つから1つを選ぶことを、最初のステージの枝分かれのように2回の小さな選択に分けています。その下の式の両辺が、同じビット数になることを確かめてみましょう。",
    },
  },
  {
    work: "Deep Learning",
    by: { en: "Goodfellow, Bengio, and Courville", ja: "Goodfellow、Bengio、Courville" },
    year: 2016,
    url: "https://www.deeplearningbook.org/",
    why: {
      en: "Figure 3.6 in the chapter on probability fits one bell curve to data with two peaks, once for each order of the KL divergence, so see which order covers both peaks.",
      ja: "確率の章の図3.6では、山が2つあるデータに1つの釣り鐘型の曲線を、KLダイバージェンスの向きを変えて2通りに当てはめています。どちらの向きなら両方の山をおおうかを見てみましょう。",
    },
  },
];
