import { range } from "../../../lib/math";

/**
 * Ring all-reduce (Patarasuk and Yuan, 2009). N GPUs in a ring each cut their array into N chunks. In N − 1 steps of
 * reduce-scatter, every GPU passes one chunk to the next GPU, which adds it to its own. Then every GPU holds the full
 * sum of one chunk. In N − 1 steps of all-gather, the finished chunks travel around the ring until every GPU has all.
 */

export type Phase = "start" | "reduce-scatter" | "all-gather";
export type Send = { from: number; to: number; chunk: number };

export type RingFrame = {
  phase: Phase;
  /** The step within the phase, from 1. Zero at the start. */
  step: number;
  /** values[gpu][chunk] after this step. */
  values: readonly (readonly number[])[];
  /** How many GPUs' numbers each value already includes. */
  counts: readonly (readonly number[])[];
  /** The chunks sent in this step. */
  sends: readonly Send[];
};

export function ringAllReduce(data: readonly (readonly number[])[]): RingFrame[] {
  const n = data.length;
  let values = data.map((r) => [...r]);
  let counts = data.map((r) => r.map(() => 1));
  const frames: RingFrame[] = [{ phase: "start", step: 0, values, counts, sends: [] }];
  const mod = (i: number) => ((i % n) + n) % n;
  for (let s = 0; s < n - 1; s++) {
    const sends = range(n).map((i) => ({ from: i, to: mod(i + 1), chunk: mod(i - s) }));
    const nv = values.map((r) => [...r]);
    const nc = counts.map((r) => [...r]);
    for (const { from, to, chunk } of sends) {
      nv[to]![chunk] = values[to]![chunk]! + values[from]![chunk]!;
      nc[to]![chunk] = counts[to]![chunk]! + counts[from]![chunk]!;
    }
    values = nv;
    counts = nc;
    frames.push({ phase: "reduce-scatter", step: s + 1, values, counts, sends });
  }
  for (let s = 0; s < n - 1; s++) {
    const sends = range(n).map((i) => ({ from: i, to: mod(i + 1), chunk: mod(i + 1 - s) }));
    const nv = values.map((r) => [...r]);
    const nc = counts.map((r) => [...r]);
    for (const { from, to, chunk } of sends) {
      nv[to]![chunk] = values[from]![chunk]!;
      nc[to]![chunk] = counts[from]![chunk]!;
    }
    values = nv;
    counts = nc;
    frames.push({ phase: "all-gather", step: s + 1, values, counts, sends });
  }
  return frames;
}

/** Small whole-number gradients for `n` GPUs, one number per chunk. */
export const gradients = (n: number) => range(n).map((g) => range(n).map((c) => ((g * 3 + c * 5) % 7) + 1));

/**
 * Seconds for a ring all-reduce of `bytes` over `gpus` GPUs: 2(N − 1) steps, each paying `latency` seconds, and
 * 2(N − 1)/N of the data through each GPU's link at `bandwidth` bytes per second.
 */
export const ringTime = (bytes: number, gpus: number, bandwidth: number, latency: number) =>
  gpus === 1 ? 0 : 2 * (gpus - 1) * latency + ((2 * (gpus - 1)) / gpus) * (bytes / bandwidth);

/** Bytes that one GPU sends: in the ring, and when every GPU sends its whole array to every other. */
export const sentPerGpu = (bytes: number, gpus: number) => ({ ring: ((2 * (gpus - 1)) / gpus) * bytes, direct: (gpus - 1) * bytes });
