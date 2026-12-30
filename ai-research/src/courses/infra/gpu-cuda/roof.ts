import type { Gpu } from "../shared/gpus";

/** What one operation costs: arithmetic, and bytes moved to and from the GPU's main memory. */
export type Cost = { flops: number; bytes: number };

export const intensity = (c: Cost) => c.flops / c.bytes;

/** The roofline: the highest speed, in TFLOP/s, that a kernel with this many FLOPs per byte can reach. */
export const attainable = (g: Gpu, flopsPerByte: number, peak = g.bf16TFLOPS) => Math.min(peak, g.bandwidthTBs * flopsPerByte);

export type Limit = "memory" | "arithmetic";
export const limitOf = (g: Gpu, flopsPerByte: number): Limit => (g.bandwidthTBs * flopsPerByte < g.bf16TFLOPS ? "memory" : "arithmetic");

/** The shortest time, in seconds, that the work can take on this GPU. */
export const fastest = (g: Gpu, c: Cost) => Math.max(c.flops / (g.bf16TFLOPS * 1e12), c.bytes / (g.bandwidthTBs * 1e12));

/** c = a + b for n numbers in fp32: read two numbers and write one, 4 bytes each, for one addition. */
export const vectorAdd = (n: number): Cost => ({ flops: n, bytes: 12 * n });

/**
 * One layer of weights, d × d in bf16, applied to b tokens at once. Each token is a row of d numbers, so this is a
 * (b × d) times (d × d) matrix multiplication. It reads the weights and the inputs, and writes the outputs.
 * Every number is assumed to cross memory once, which is what a good kernel achieves.
 */
export const layer = (d: number, b: number): Cost => ({ flops: 2 * d * d * b, bytes: 2 * (d * d + 2 * b * d) });

/** The width of LLaMA 7B, whose layers are 4,096 numbers wide. */
export const WIDTH = 4096;
