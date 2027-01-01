import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Accurate, Large Minibatch SGD: Training ImageNet in 1 Hour",
    by: { en: "Goyal and others", ja: "Goyalほか" },
    year: 2017,
    url: "https://arxiv.org/abs/1706.02677",
    why: {
      en: "Figure 1 shows that, with the learning rate raised in step with the batch as Section 2 explains, the error stays flat up to a global batch of 8,192 images and then rises, which is why the global batch is a choice about training.",
      ja: "図1を見ると、2節で説明するように学習率をバッチに合わせて上げれば、グローバルバッチが8,192枚の画像になるまで誤差は変わらず、それを超えると増えていきます。グローバルバッチが学習の設定として選ぶものである理由は、ここにあります。",
    },
  },
  {
    work: "The Llama 3 Herd of Models",
    by: { en: "Llama Team, AI at Meta", ja: "MetaのLlamaチーム" },
    year: 2024,
    url: "https://arxiv.org/abs/2407.21783",
    why: {
      en: "Section 3.3.4 tells the story behind this page's callout, and Table 5 sorts the 419 unexpected stops by cause. Count how many came from the GPUs' HBM alone.",
      ja: "3.3.4節には、このページの囲みで紹介した話が詳しく書かれています。表5では、予定外の419回の停止が原因ごとに分けられているので、GPUのHBMだけが原因だったものが何回あるかを数えてみましょう。",
    },
  },
];
