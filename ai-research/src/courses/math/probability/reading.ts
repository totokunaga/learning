import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Deep Learning",
    by: { en: "Goodfellow, Bengio, and Courville", ja: "Goodfellow、Bengio、Courville" },
    year: 2016,
    url: "https://www.deeplearningbook.org/",
    why: {
      en: "Section 3.9.3 of the chapter on probability gives two reasons to pick the bell curve when you know little about the data, so find both and compare the first with the sum of many small effects on this page.",
      ja: "確率の章の3.9.3節は、データについてあまりわからないときに釣り鐘型の曲線を選ぶ理由を2つ挙げています。両方を見つけ、1つ目を、このページで見た「たくさんの小さな効果の合計」と比べてみましょう。",
    },
  },
];
