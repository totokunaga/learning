import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Mathematics for Machine Learning",
    by: { en: "Deisenroth, Faisal, and Ong", ja: "Deisenroth、Faisal、Ong" },
    year: 2020,
    url: "https://mml-book.github.io/",
    why: {
      en: "Figure 4.4 in Section 4.2 sends a grid of points through five 2 × 2 matrices, much like the last stage, so find the rotation and read why the book draws no eigenvector for it.",
      ja: "4.2節の図4.4は、最後のステージと同じように、点を並べた格子を5つの 2 × 2 行列で動かしています。その中から回転を見つけ、その行列にだけ固有ベクトルが描かれていない理由を読んでみましょう。",
    },
  },
];
