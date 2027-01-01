import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "ZeRO: Memory Optimizations Toward Training Trillion Parameter Models",
    by: { en: "Rajbhandari, Rasley, Ruwase, and He", ja: "Rajbhandari、Rasley、Ruwase、He" },
    year: 2019,
    url: "https://arxiv.org/abs/1910.02054",
    why: {
      en: "Figure 1 draws the table at the top of this page as bars, with the formula behind each number. Its K = 12 is the 4 bytes of the 32-bit copy plus the 8 of Adam.",
      ja: "図1は、このページの最初の表を棒グラフにしたもので、それぞれの数の元になる式も書かれています。そこにあるK = 12は、32ビットのコピーの4バイトとAdamの8バイトを足したものです。",
    },
  },
  {
    work: "Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism",
    by: { en: "Shoeybi and others", ja: "Shoeybiほか" },
    year: 2019,
    url: "https://arxiv.org/abs/1909.08053",
    why: {
      en: "Figure 3a is the split in the first stage above, and Figure 3b does the same for self-attention, giving each GPU whole heads, so that the only all-reduce comes after the block's last matrix.",
      ja: "図3aは、上の最初のステージの分け方そのものです。図3bでは同じ方法をセルフアテンションに使い、各GPUにヘッドを丸ごと受け持たせます。そのため、All-Reduceが必要になるのは、ブロックの最後の行列のあとだけです。",
    },
  },
  {
    work: "GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism",
    by: { en: "Huang and others", ja: "Huangほか" },
    year: 2018,
    url: "https://arxiv.org/abs/1811.06965",
    why: {
      en: "Figure 2c is the GPipe schedule of the second stage above, with 4 devices and 4 micro-batches, and Section 2.3 says when its bubble stops mattering: at least 4 micro-batches per device.",
      ja: "図2cは、上の2つ目のステージのGPipeのスケジュールを、装置4台、マイクロバッチ4個で描いたものです。2.3節には、バブルを気にしなくてよくなる条件が書かれています。装置1台あたり、マイクロバッチが4個以上あることです。",
    },
  },
];
