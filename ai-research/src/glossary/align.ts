import type { Terms } from "./types";

export const terms = {
  fineTuning: {
    home: "align/sft",
    term: { en: "fine-tuning", ja: "ファインチューニング" },
    def: { en: "Training an already trained model a little more on new examples, to teach it a specific behavior.", ja: "学習済みのモデルを新しい例で少しだけ追加学習し、特定のふるまいを教えることです。" },
  },
} as const satisfies Terms;
