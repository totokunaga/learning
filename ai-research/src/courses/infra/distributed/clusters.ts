/** Chips used to train well-known models, as each paper reports them. `count` is null when the paper gives no number. */
export type Run = { model: string; year: number; chip: string; count: number | null };

export const RUNS: readonly Run[] = [
  { model: "AlexNet", year: 2012, chip: "GTX 580", count: 2 },
  { model: "GPT-3 175B", year: 2020, chip: "V100", count: null },
  { model: "Megatron-Turing NLG 530B", year: 2022, chip: "A100", count: 4480 },
  { model: "PaLM 540B", year: 2022, chip: "TPU v4", count: 6144 },
  { model: "OPT-175B", year: 2022, chip: "A100", count: 992 },
  { model: "BLOOM 176B", year: 2022, chip: "A100", count: 384 },
  { model: "LLaMA 65B", year: 2023, chip: "A100", count: 2048 },
  { model: "Llama 3 405B", year: 2024, chip: "H100", count: 16384 },
  { model: "DeepSeek-V3", year: 2024, chip: "H800", count: 2048 },
];
