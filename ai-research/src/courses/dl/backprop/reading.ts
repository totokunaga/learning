import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Learning representations by back-propagating errors",
    by: { en: "Rumelhart, Hinton, and Williams", ja: "Rumelhart、Hinton、Williams" },
    year: 1986,
    url: "https://www.nature.com/articles/323533a0",
    why: {
      en: "Equations 4 to 7 are the backward pass you ran by hand, written for the S-shaped curve. Find y(1 − y), the local slope of that curve, and the sum in equation 7 over every neuron that a value feeds.",
      ja: "式4から式7は、あなたが手で計算したバックワードパスを、S字形の曲線について書いたものです。その曲線の局所的な傾きである y(1 − y) と、ある値が送られる先のすべてのニューロンについて足し合わせている式7を探してみましょう。",
    },
  },
];
