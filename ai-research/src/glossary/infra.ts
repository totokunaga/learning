import type { Terms } from "./types";

export const terms = {
  gpu: {
    home: "infra/gpu-cuda",
    term: { en: "GPU", ja: "GPU" },
    def: { en: "A processor with thousands of small units that do the same operation on many numbers at once.", ja: "何千もの小さな演算ユニットが、たくさんの数に同じ計算を一度に行うプロセッサです。" },
  },
} as const satisfies Terms;
