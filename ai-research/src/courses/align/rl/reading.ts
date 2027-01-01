import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Fine-Tuning Language Models from Human Preferences",
    by: { en: "Ziegler and others", ja: "Zieglerほか" },
    year: 2019,
    url: "https://arxiv.org/abs/1909.08593",
    why: {
      en: "Equation 2 in Section 2 is the reward with a KL penalty from this page, and Table 10 shows what a policy wrote without that penalty: \"These These These sound flowed instantly easily easily\".",
      ja: "2節の式（2）は、このページのKLペナルティつきの報酬です。表10には、このペナルティなしで学習した方策が書いた、意味をなさない繰り返しの文章が載っています。",
    },
  },
  {
    work: "Back to Basics: Revisiting REINFORCE Style Optimization for Learning from Human Feedback in LLMs",
    by: { en: "Ahmadian and others", ja: "Ahmadianほか" },
    year: 2024,
    url: "https://arxiv.org/abs/2402.14740",
    why: {
      en: "Section 2.3 builds each answer's baseline from the other answers to the same prompt. Figure 2 tracks the test reward during training, and this leave-one-out version, RLOO, stays ahead of every other method, PPO included.",
      ja: "2.3節では、各答えのベースラインを、同じプロンプトへのほかの答えから作ります。図2は学習中のテストでの報酬を追ったもので、この「1つ抜き」の方法（RLOO）が、PPOを含むほかのどの方法よりも上にあり続けます。",
    },
  },
];
