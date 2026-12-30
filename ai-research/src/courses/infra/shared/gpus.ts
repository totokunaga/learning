/**
 * Data center GPUs, as NVIDIA's own spec sheets give them. Peak FLOP/s are dense: NVIDIA's headline Tensor Core
 * numbers assume 2:4 sparsity and are twice these.
 */
export type GpuId = "a100" | "h100" | "h200";

export type Gpu = {
  name: string;
  /** The year NVIDIA announced it. */
  year: number;
  memoryGB: number;
  /** Bytes per second between the GPU's memory and its chip, in TB/s. */
  bandwidthTBs: number;
  /** Peak dense bf16 Tensor Core arithmetic, in TFLOP/s. */
  bf16TFLOPS: number;
  /** Peak FP32 arithmetic without Tensor Cores, in TFLOP/s. */
  fp32TFLOPS: number;
  /** Total NVLink bandwidth of one GPU, both directions, in GB/s. */
  nvlinkGBs: number;
  sms: number;
};

export const GPUS: Readonly<Record<GpuId, Gpu>> = {
  a100: { name: "A100 80GB SXM", year: 2020, memoryGB: 80, bandwidthTBs: 2.039, bf16TFLOPS: 312, fp32TFLOPS: 19.5, nvlinkGBs: 600, sms: 108 },
  h100: { name: "H100 SXM", year: 2022, memoryGB: 80, bandwidthTBs: 3.35, bf16TFLOPS: 989, fp32TFLOPS: 67, nvlinkGBs: 900, sms: 132 },
  h200: { name: "H200 SXM", year: 2023, memoryGB: 141, bandwidthTBs: 4.8, bf16TFLOPS: 989, fp32TFLOPS: 67, nvlinkGBs: 900, sms: 132 },
};

/** Memory sizes the calculators offer, from a gaming card to the largest data center GPU above. */
export type CardId = "rtx4090" | "h100" | "h200";
export const CARDS: Readonly<Record<CardId, { name: string; year: number; memoryGB: number }>> = {
  rtx4090: { name: "RTX 4090", year: 2022, memoryGB: 24 },
  h100: { name: GPUS.h100.name, year: GPUS.h100.year, memoryGB: GPUS.h100.memoryGB },
  h200: { name: GPUS.h200.name, year: GPUS.h200.year, memoryGB: GPUS.h200.memoryGB },
};

/** FLOPs per byte a kernel needs before arithmetic, not memory, limits it. */
export const ridge = (g: Gpu) => g.bf16TFLOPS / g.bandwidthTBs;

const GB = 1e9;
/** A size in bytes as a short string, such as "13 GB", "820 MB", or "1.2 TB". */
export function bytes(b: number): string {
  const units: readonly [number, string][] = [[1e12, "TB"], [GB, "GB"], [1e6, "MB"], [1e3, "KB"]];
  const [size, name] = units.find(([s]) => b >= s) ?? [1, "B"];
  const v = b / size;
  return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1).replace(/\.0$/, "") : v.toFixed(2).replace(/\.?0+$/, "")} ${name}`;
}
export const gigabytes = (b: number) => b / GB;
