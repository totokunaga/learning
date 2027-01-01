import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Calculus on Computational Graphs: Backpropagation",
    by: { en: "Christopher Olah", ja: "Christopher Olah" },
    year: 2015,
    url: "https://colah.github.io/posts/2015-08-Backprop/",
    why: {
      en: "The section \"Computational Victories\" shows that one walk backward from the output gives the slope for every input, and says how much faster that is for a function with a million inputs.",
      ja: "「Computational Victories」の節では、出力から1回逆向きにたどるだけで、すべての入力についての傾きが求まることを示し、入力が100万個ある関数ならどれだけ速くなるかを述べています。",
    },
  },
  {
    work: "Mathematics for Machine Learning",
    by: { en: "Deisenroth, Faisal, and Ong", ja: "Deisenroth、Faisal、Ong" },
    year: 2020,
    url: "https://mml-book.github.io/",
    why: {
      en: "Example 5.6 in Section 5.2 finds both partial derivatives of (x + 2y³)² with the chain rule, so work them out yourself before you read the answer.",
      ja: "5.2節の例5.6では、連鎖律を使って (x + 2y³)² の2つの偏微分を求めています。答えを読む前に、自分で計算してみましょう。",
    },
  },
];
