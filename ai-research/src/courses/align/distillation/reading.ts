import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Distilling the Knowledge in a Neural Network",
    by: { en: "Hinton, Vinyals, and Dean", ja: "Hinton、Vinyals、Dean" },
    year: 2015,
    url: "https://arxiv.org/abs/1503.02531",
    why: {
      en: "Section 2 gives this page's temperature and its T² factor in under a page, and Section 3 is the test in which the student never sees a 3.",
      ja: "2節には、このページの温度とT²の係数が、1ページたらずで書かれています。3節は、生徒が3を一度も見ない実験です。",
    },
  },
  {
    work: "Sequence-Level Knowledge Distillation",
    by: { en: "Kim and Rush", ja: "Kim、Rush" },
    year: 2016,
    url: "https://arxiv.org/abs/1606.07947",
    why: {
      en: "Figure 1 draws word-level and sequence-level distillation side by side. Find what the student trains on in each.",
      ja: "図1は、単語レベルの蒸留と系列レベルの蒸留を並べて描いています。それぞれで、生徒が何を使って学習するかを探しましょう。",
    },
  },
];
