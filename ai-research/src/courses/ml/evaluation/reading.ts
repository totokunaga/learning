import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Do ImageNet Classifiers Generalize to ImageNet?",
    by: { en: "Recht and others", ja: "Rechtほか" },
    year: 2019,
    url: "https://arxiv.org/abs/1902.10811",
    why: {
      en: "Figure 1 plots each model's accuracy on the old test set against its accuracy on a newly built one. Every model drops, yet the points stay close to one straight line, so the order of the models barely changes.",
      ja: "図1は、各モデルの古いテストセットでの正解率と、新しく作ったテストセットでの正解率を並べた図です。どのモデルも下がりますが、点は1本の直線の近くに並ぶので、モデルの順位はほとんど変わりません。そのことを確かめてみましょう。",
    },
  },
  {
    work: "Fine-Tuning Pretrained Language Models: Weight Initializations, Data Orders, and Early Stopping",
    by: { en: "Dodge and others", ja: "Dodgeほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2002.06305",
    why: {
      en: "Figure 2 gives one colored cell to each training run, with only the random seeds changed. Look at the smaller data sets, where some runs fail completely.",
      ja: "図2では、乱数のシードだけを変えた学習の1回1回を、色のついたマス1つで表しています。小さなデータセットでは、まったく学習できなかった回もあることを見てみましょう。",
    },
  },
  {
    work: "Leakage and the Reproducibility Crisis in ML-based Science",
    by: { en: "Kapoor and Narayanan", ja: "Kapoor、Narayanan" },
    year: 2022,
    url: "https://arxiv.org/abs/2207.07048",
    why: {
      en: "Table 1 lists the 17 fields from this page. Figure 1 then fixes the leaks in four papers on predicting civil wars: compare the complex models with plain logistic regression before and after.",
      ja: "表1には、このページで触れた17の分野が並んでいます。図1では、内戦を予測する4本の論文の漏れを直しています。直す前とあとで、複雑なモデルと素朴なロジスティック回帰を比べてみましょう。",
    },
  },
];
