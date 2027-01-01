import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Understanding deep learning requires rethinking generalization",
    by: { en: "Zhang and others", ja: "Zhangほか" },
    year: 2016,
    url: "https://arxiv.org/abs/1611.03530",
    why: {
      en: "This is the random-label study from this page. In Figure 1(a), watch the training loss fall to zero even for random labels and random pixels, then see in part (c) how the test error grows.",
      ja: "このページで紹介した、ランダムなラベルの研究です。図1(a)では、ラベルや画素がでたらめでも学習データの損失が0まで下がるようすを、(c)ではテストの誤りが増えていくようすを見てみましょう。",
    },
  },
  {
    work: "Reconciling modern machine learning practice and the bias-variance trade-off",
    by: { en: "Belkin and others", ja: "Belkinほか" },
    year: 2018,
    url: "https://arxiv.org/abs/1812.11118",
    why: {
      en: "Figure 1 puts the classic U-shaped test curve next to double descent. Find the point where the training error reaches zero, and see what the test error does after it.",
      ja: "図1では、昔ながらのU字形のテスト誤差の曲線と、二重降下を並べています。学習データの誤差が0になる点を探し、そのあとでテスト誤差がどうなるかを見てみましょう。",
    },
  },
];
