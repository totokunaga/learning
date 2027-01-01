import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "PyTorch: An Imperative Style, High-Performance Deep Learning Library",
    by: { en: "Paszke and others", ja: "Paszkeほか" },
    year: 2019,
    url: "https://arxiv.org/abs/1912.01703",
    why: {
      en: "Listing 1 builds a layer and a model in a few lines, as this page does. Look closely at forward: the output of ReLU is never used, so even the authors' own example hides a bug.",
      ja: "リスト1では、このページと同じように、数行で層とモデルを作っています。forwardをよく見てください。ReLUの出力がどこにも使われていません。作った本人たちの例にさえ、バグが隠れているのです。",
    },
  },
  {
    work: "A Recipe for Training Neural Networks",
    by: { en: "Andrej Karpathy", ja: "Andrej Karpathy" },
    year: 2019,
    url: "https://karpathy.github.io/2019/04/25/recipe/",
    why: {
      en: "Step 2 of the recipe lists checks to run before a long run. One of them, \"overfit one batch\", is the test in the last callout.",
      ja: "レシピの手順2には、長い学習を始める前に行う確認が並んでいます。その1つ、1つのバッチだけで過学習させる確認（overfit one batch）は、最後の囲みで紹介したテストです。",
    },
  },
];
