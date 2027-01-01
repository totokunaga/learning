import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Deep Residual Learning for Image Recognition",
    by: { en: "He and others", ja: "Heほか" },
    year: 2015,
    url: "https://arxiv.org/abs/1512.03385",
    why: {
      en: "Figure 1 is the surprise this page starts from: the 56-layer network has the higher error even on its training data. Figure 2 is the shortcut that fixed it.",
      ja: "図1は、このページの出発点になった意外な結果です。56層のネットワークは、学習データでさえ誤差が大きくなっています。図2は、それを解決した近道です。",
    },
  },
  {
    work: "Understanding LSTM Networks",
    by: { en: "Christopher Olah", ja: "Christopher Olah" },
    year: 2015,
    url: "https://colah.github.io/posts/2015-08-Understanding-LSTMs/",
    why: {
      en: "The section \"Step-by-Step LSTM Walk Through\" takes one gate at a time. Its example, a pronoun that must remember its subject, is the Mary sentence of the second stage.",
      ja: "LSTMを1段階ずつたどる節（Step-by-Step LSTM Walk Through）では、ゲートを1つずつ説明しています。その例に出てくる、主語を覚えておかなければならない代名詞は、2つ目の実験のMaryの文と同じ問題です。",
    },
  },
  {
    work: "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale",
    by: { en: "Dosovitskiy and others", ja: "Dosovitskiyほか" },
    year: 2020,
    url: "https://arxiv.org/abs/2010.11929",
    why: {
      en: "Figure 3 is the trade-off of the last section. ResNets win when the pre-training data is small, and Vision Transformers overtake them as it grows.",
      ja: "図3は、最後の節で見たトレードオフを表しています。事前学習のデータが少ないうちはResNetが勝ちますが、データが増えるにつれて、Vision Transformerが追い抜きます。",
    },
  },
];
