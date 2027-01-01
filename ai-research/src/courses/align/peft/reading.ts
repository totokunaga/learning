import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "LoRA: Low-Rank Adaptation of Large Language Models",
    by: { en: "Hu and others", ja: "Huほか" },
    year: 2021,
    url: "https://arxiv.org/abs/2106.09685",
    why: {
      en: "Table 6 tries ranks from 1 to 64 on GPT-3 and finds rank 1 already enough when both the query and value matrices get an adapter.",
      ja: "表6では、GPT-3でランクを1から64まで変えて試しています。クエリとバリューの両方の行列にアダプターをつければ、ランク1ですでに十分でした。",
    },
  },
  {
    work: "QLoRA: Efficient Finetuning of Quantized LLMs",
    by: { en: "Dettmers and others", ja: "Dettmersほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2305.14314",
    why: {
      en: "Figure 1 draws full fine-tuning, LoRA, and QLoRA side by side. Find the one part that drops from 16 to 4 bits, and where the optimizer state goes when GPU memory runs short.",
      ja: "図1は、フルファインチューニング、LoRA、QLoRAを並べて描いています。16ビットから4ビットになるのはどの部分か、そしてGPUのメモリが足りなくなるとオプティマイザの状態がどこへ移されるかを探しましょう。",
    },
  },
];
