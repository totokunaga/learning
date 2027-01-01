import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Deep reinforcement learning from human preferences",
    by: { en: "Christiano and others", ja: "Christianoほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1706.03741",
    why: {
      en: "Figure 1 is this page's loop in one drawing: people compare clips, a reward predictor learns from the comparisons, and RL maximizes what it predicts.",
      ja: "図1は、このページの流れを1枚の図にしたものです。人が動画を比べ、その比較から報酬の予測器が学び、強化学習がその予測を最大にします。",
    },
  },
  {
    work: "Scaling Laws for Reward Model Overoptimization",
    by: { en: "Gao, Schulman, and Hilton", ja: "Gao、Schulman、Hilton" },
    year: 2022,
    url: "https://arxiv.org/abs/2210.10760",
    why: {
      en: "Figure 1 is the measurement behind the last section. The policy size stays fixed while the reward model grows, and at every size the gold score first rises and then falls.",
      ja: "図1は、最後の節で紹介した測定です。方策の大きさは変えずに報酬モデルを大きくしていきますが、どの大きさでも、本物の点数ははじめは上がり、やがて下がります。",
    },
  },
  {
    work: "Constitutional AI: Harmlessness from AI Feedback",
    by: { en: "Bai and others", ja: "Baiほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2212.08073",
    why: {
      en: "Section 4.1 shows the prompt that turns a model into a labeler: a conversation, one principle, and two answers marked (A) and (B).",
      ja: "4.1節には、モデルを評価者に変えるプロンプトが載っています。会話、1つの原則、そして（A）と（B）の印をつけた2つの答えです。",
    },
  },
];
