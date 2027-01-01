import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Training Compute-Optimal Large Language Models",
    by: { en: "Hoffmann and others", ja: "Hoffmannほか" },
    year: 2022,
    url: "https://arxiv.org/abs/2203.15556",
    why: {
      en: "Figure 3 is the first stage at full size: each budget on the left is a valley, and the other two panels follow the lowest points up to Gopher's budget. Table 3 lists how many tokens each model size should read.",
      ja: "図3は、最初のステージを本物の規模で行ったものです。左のグラフでは予算ごとに谷ができ、ほかの2つのグラフは、その谷底をGopherの予算までたどっています。表3には、それぞれの大きさのモデルが読むべきトークン数が載っています。",
    },
  },
  {
    work: "Chinchilla Scaling: A replication attempt",
    by: { en: "Besiroglu, Erdil, Barnett, and You", ja: "Besiroglu、Erdil、Barnett、You" },
    year: 2024,
    url: "https://arxiv.org/abs/2404.10102",
    why: {
      en: "Figure 5 draws the tokens per parameter that the refit recommends as the budget grows. Its caption gives the verdict: the refit agrees with how Chinchilla itself was trained, and the published fit does not.",
      ja: "図5は、当てはめ直した結果が勧める1パラメータあたりのトークン数を、予算に対して描いています。その説明文に結論があります。当てはめ直した結果はChinchilla自身の学習のしかたと合い、公表された当てはめは合いません。",
    },
  },
];
