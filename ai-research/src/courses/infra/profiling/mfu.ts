import { GPUS } from "../shared/gpus";

/** Peak dense bf16 FLOP/s of each chip, from its maker's specifications. */
export type ChipId = "a100" | "h100" | "tpuv4";
export const CHIPS: Readonly<Record<ChipId, { name: string; peakTFLOPS: number }>> = {
  a100: { name: GPUS.a100.name, peakTFLOPS: GPUS.a100.bf16TFLOPS },
  h100: { name: GPUS.h100.name, peakTFLOPS: GPUS.h100.bf16TFLOPS },
  tpuv4: { name: "TPU v4", peakTFLOPS: 275 },
};

export type Measured = { params: number; tokensPerChip: number; chip: ChipId };

/** Training FLOPs per token: about 2 for each parameter forward and 4 backward. Attention's own FLOPs are left out. */
export const flopsPerToken = (params: number) => 6 * params;

/** The FLOP/s per chip that the model needs at the measured speed. */
export const modelFlops = (m: Measured) => flopsPerToken(m.params) * m.tokensPerChip;

export const mfu = (m: Measured) => modelFlops(m) / (CHIPS[m.chip].peakTFLOPS * 1e12);

/** Tokens per second per chip needed to reach a given MFU. */
export const tokensFor = (params: number, chip: ChipId, target: number) => (target * CHIPS[chip].peakTFLOPS * 1e12) / flopsPerToken(params);

export const trainingDays = (tokens: number, tokensPerChip: number, chips: number) => tokens / (tokensPerChip * chips) / 86_400;

export type PresetId = "llama" | "palm";

/**
 * Published runs. LLaMA 65B reports about 380 tokens per second per GPU on 2,048 A100s, and 21 days for 1.4T tokens.
 * PaLM 540B reports 238.3K tokens per second on 6,144 TPU v4 chips, and an MFU of 45.7% without attention.
 */
export const PRESETS: Readonly<Record<PresetId, Measured & { chips: number; tokens: number }>> = {
  llama: { params: 65.2e9, tokensPerChip: 380, chip: "a100", chips: 2048, tokens: 1.4e12 },
  palm: { params: 540.35e9, tokensPerChip: 238_300 / 6144, chip: "tpuv4", chips: 6144, tokens: 780e9 },
};
