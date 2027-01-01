import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Automatic Differentiation in Machine Learning: a Survey",
    by: { en: "Baydin and others", ja: "Baydinほか" },
    year: 2018,
    url: "https://arxiv.org/abs/1502.05767",
    why: {
      en: "Figure 3 is the step-size stage: the error falls as h shrinks, then grows again once rounding takes over. Tables 2 and 3 run both modes on a function that uses x₁ twice, like a × b + a.",
      ja: "図3は、ステップ幅の実験と同じことを示しています。hを小さくすると誤差は減りますが、丸め誤差が効き始めると、また増えていきます。表2と表3では、a × b + aのようにx₁を2回使う関数で、2つのモードを1ステップずつ実行しています。",
    },
  },
  {
    work: "Calculus on Computational Graphs: Backpropagation",
    by: { en: "Christopher Olah", ja: "Christopher Olah" },
    year: 2015,
    url: "https://colah.github.io/posts/2015-08-Backprop/",
    why: {
      en: "The section \"Factoring Paths\" shows why forward mode follows one input and reverse mode one output. \"Computational Victories\" says what that saves for a function with a million inputs.",
      ja: "「Factoring Paths」の節では、フォワードモードが1つの入力を、リバースモードが1つの出力をたどる理由がわかります。「Computational Victories」の節では、入力が100万個ある関数でそれがどれだけの節約になるかを説明しています。",
    },
  },
];
