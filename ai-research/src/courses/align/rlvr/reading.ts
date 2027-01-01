import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
    by: { en: "DeepSeek-AI", ja: "DeepSeek-AI" },
    year: 2025,
    url: "https://arxiv.org/abs/2501.12948",
    why: {
      en: "Figure 1 follows DeepSeek-R1-Zero through RL: its AIME score climbs in panel (a) while its answers grow longer in panel (b). Section 2.2 gives its two rule-based rewards.",
      ja: "図1は、強化学習中のDeepSeek-R1-Zeroを追っています。（a）ではAIMEの点数が上がり、（b）では答えが長くなっていきます。2.2節には、規則による2つの報酬が書かれています。",
    },
  },
  {
    work: "Evaluating Large Language Models Trained on Code",
    by: { en: "Chen and others", ja: "Chenほか" },
    year: 2021,
    url: "https://arxiv.org/abs/2107.03374",
    why: {
      en: "Section 2.1 gives the pass@k formula from this page, and Figure 3 computes it in a few lines of Python. Appendix A shows that the easier guess 1 − (1 − p̂)^k comes out too low.",
      ja: "2.1節には、このページのpass@kの式が載っていて、図3はそれを数行のPythonで計算しています。付録Aでは、もっと簡単な 1 − (1 − p̂)^k という見積もりが低く出すぎることを示しています。",
    },
  },
  {
    work: "Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?",
    by: { en: "Yue and others", ja: "Yueほか" },
    year: 2025,
    url: "https://arxiv.org/abs/2504.13837",
    why: {
      en: "Figure 2 is the pass@k stage on real math benchmarks: the RL models lead at small k, and the base models catch up and pass them as k grows to the hundreds.",
      ja: "図2は、pass@kのステージを本物の数学のベンチマークで行ったものです。小さなkでは強化学習のモデルが上回り、kが数百まで大きくなると、ベースモデルが追いついて追い越します。",
    },
  },
];
