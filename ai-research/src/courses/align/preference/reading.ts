import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Proximal Policy Optimization Algorithms",
    by: { en: "Schulman and others", ja: "Schulmanほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1707.06347",
    why: {
      en: "Figure 1 plots one token's term of the clipped objective against the probability ratio, for a positive and for a negative advantage. Find where each line goes flat.",
      ja: "図1は、クリップした目的関数のトークン1つ分の項を、確率比に対して描いています。アドバンテージが正のときと負のときで、線が平らになる場所を探しましょう。",
    },
  },
  {
    work: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    by: { en: "Rafailov and others", ja: "Rafailovほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2305.18290",
    why: {
      en: "Section 4 derives the DPO loss in about a page, starting from Equation 4, the best policy for reward minus a KL penalty. Watch the term with Z(x) cancel when two answers to the same prompt are compared.",
      ja: "4節では、「報酬 − KLペナルティ」を最大にする最善の方策である式（4）から出発して、1ページほどでDPOの損失を導いています。同じプロンプトへの2つの答えを比べるとき、Z(x)を含む項が消えるところに注目しましょう。",
    },
  },
  {
    work: "DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models",
    by: { en: "Shao and others", ja: "Shaoほか" },
    year: 2024,
    url: "https://arxiv.org/abs/2402.03300",
    why: {
      en: "Figure 4 draws PPO and GRPO side by side. Find the value model that GRPO removes, and the group of outputs that takes its place.",
      ja: "図4は、PPOとGRPOを並べて描いています。GRPOが取り除いた価値モデルと、その代わりになる出力のグループを探しましょう。",
    },
  },
];
