/**
 * What a training run costs in GPU time, from C = 6 · N · D. The peak is NVIDIA's figure for an H100 SXM in bf16
 * without sparsity: the datasheet lists 1,979 teraFLOPS "with sparsity", which is twice the dense rate. Model FLOPs
 * utilization (MFU) is the share of that peak a real run achieves.
 */
const H100_BF16_DENSE = 989e12;

export const trainingFlops = (n: number, d: number) => 6 * n * d;
export const gpuHours = (flops: number, mfu: number) => flops / (H100_BF16_DENSE * mfu) / 3600;
export const daysOn = (flops: number, mfu: number, gpus: number) => gpuHours(flops, mfu) / gpus / 24;

/** Llama 3.1 405B as reported: 405B parameters, 15.6T tokens, up to 16,384 H100s, 30.84M GPU hours, MFU 38 to 43%. */
export const LLAMA_405B = { n: 405e9, d: 15.6e12, gpus: 16_384, reportedGpuHours: 30.84e6, mfu: 0.4, highestMfu: 0.43 } as const;

/**
 * How an estimate of Llama 3.1 405B's GPU hours compares with Meta's report. "over": it needs more hours than Meta
 * reported, so the real run used its GPUs better. "fastMfu": fewer, at an MFU above the highest Meta reported, so much of
 * the gap is that setting. "under": fewer at a reported MFU, so the gap is work that 6ND leaves out.
 */
export function againstReport(hours: number, mfu: number): "over" | "fastMfu" | "under" {
  if (hours >= LLAMA_405B.reportedGpuHours) return "over";
  return mfu > LLAMA_405B.highestMfu + 1e-9 ? "fastMfu" : "under";
}
