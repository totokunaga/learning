import type { Terms } from "./types";

export const terms = {
  pretraining: {
    home: "pretrain/data",
    term: { en: "pre-training", ja: "事前学習" },
    def: { en: "The first and longest training stage, where a model learns to predict the next token on a huge amount of text.", ja: "最初に行う、もっとも長い学習の段階です。大量の文章で、次のトークンを予測することを学びます。" },
  },
  batch: {
    home: "pretrain/training",
    term: { en: "batch", ja: "バッチ" },
    def: { en: "The group of examples a model processes together in one training step.", ja: "1回の学習ステップで、モデルがまとめて処理する例の集まりです。" },
  },
  flop: {
    home: "pretrain/compute-optimal",
    term: { en: "FLOP", ja: "FLOP" },
    def: { en: "One addition or multiplication of decimal numbers. Training cost is counted in FLOPs.", ja: "小数の足し算または掛け算1回のことです。学習にかかる計算量は、FLOPの数で表します。" },
  },
} as const satisfies Terms;
