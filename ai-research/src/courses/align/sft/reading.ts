import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Training language models to follow instructions with human feedback",
    by: { en: "Ouyang and others", ja: "Ouyangほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2203.02155",
    why: {
      en: "Figure 2 draws the whole phase in three steps: SFT, a reward model, then PPO. This page is step 1, so find what data that step needs.",
      ja: "図2は、このフェーズ全体を3つのステップで描いています。SFT、報酬モデル、そしてPPOです。このページはステップ1なので、そのステップに必要なデータを確かめましょう。",
    },
  },
  {
    work: "LIMA: Less Is More for Alignment",
    by: { en: "Zhou and others", ja: "Zhouほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2305.11206",
    why: {
      en: "Figure 6 is the surprise behind this page's section on LIMA: with up to 16 times more examples, the quality of the answers, as ChatGPT scored it, barely moves.",
      ja: "図6は、このページのLIMAの節の、意外な結果のもとになったものです。例を最大16倍に増やしても、ChatGPTがつけた答えの質の点数は、ほとんど変わりません。",
    },
  },
];
