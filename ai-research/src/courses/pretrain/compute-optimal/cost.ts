/**
 * What a training run costs in GPU time, from C = 6 · N · D. The peak is NVIDIA's figure for an H100 SXM in bf16
 * without sparsity: the datasheet lists 1,979 teraFLOPS "with sparsity", which is twice the dense rate. Model FLOPs
 * utilization (MFU) is the share of that peak a real run achieves.
 */
export const H100_BF16_DENSE = 989e12;

export const trainingFlops = (n: number, d: number) => 6 * n * d;
export const gpuHours = (flops: number, mfu: number) => flops / (H100_BF16_DENSE * mfu) / 3600;
export const daysOn = (flops: number, mfu: number, gpus: number) => gpuHours(flops, mfu) / gpus / 24;

/** Llama 3.1 405B as reported: 405B parameters, 15.6T tokens, up to 16,384 H100s, 30.84M GPU hours, MFU 38 to 43%. */
export const LLAMA_405B = { n: 405e9, d: 15.6e12, gpus: 16_384, reportedGpuHours: 30.84e6, mfu: 0.4 } as const;
