import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Deep Learning",
    by: { en: "Goodfellow, Bengio, and Courville", ja: "Goodfellow、Bengio、Courville" },
    year: 2016,
    url: "https://www.deeplearningbook.org/",
    why: {
      en: "In chapter 6, section 6.1 solves XOR with two ReLU neurons, as in the folding stage. Figure 6.1 shows the four points before and after the hidden layer.",
      ja: "6章の6.1節では、平面を折る実験と同じように、2個のReLUニューロンでXORを解いています。図6.1は、4つの点を、隠れ層を通る前と後で並べたものです。",
    },
  },
];
