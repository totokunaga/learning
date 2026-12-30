import { ringTime } from "./ring";

/**
 * The backward pass of a model, with its gradients all-reduced in buckets. Layers finish from the last to the first.
 * A bucket's all-reduce starts once its bytes are ready and the previous all-reduce is done.
 * The sizes, speeds, and latency are assumed round numbers, not measurements.
 */

export type Setup = {
  layers: number;
  /** Bytes of gradients each layer produces. */
  layerBytes: number;
  /** Seconds of backward compute per layer. */
  layerSeconds: number;
  gpus: number;
  /** Bytes per second through each GPU's network link. */
  bandwidth: number;
  /** Seconds per step of the ring. */
  latency: number;
  bucketBytes: number;
  /** Start each bucket's all-reduce during the backward pass, or wait for the backward pass to end. */
  overlap: boolean;
};

export type Block = { lane: "compute" | "comm"; start: number; end: number; index: number };
export type Timeline = { blocks: Block[]; backward: number; comm: number; step: number; buckets: number };

export const ASSUMED: Setup = {
  layers: 24,
  layerBytes: 100e6,
  layerSeconds: 0.01,
  gpus: 64,
  bandwidth: 50e9,
  latency: 5e-6,
  bucketBytes: 25e6,
  overlap: true,
};

export function timeline(s: Setup): Timeline {
  const blocks: Block[] = [];
  const total = s.layers * s.layerBytes;
  for (let i = 0; i < s.layers; i++) blocks.push({ lane: "compute", start: i * s.layerSeconds, end: (i + 1) * s.layerSeconds, index: s.layers - i });
  const backward = s.layers * s.layerSeconds;
  const size = Math.min(s.bucketBytes, total);
  const buckets = Math.ceil(total / size);
  let free = s.overlap ? 0 : backward;
  let comm = 0;
  for (let k = 0; k < buckets; k++) {
    const bytes = Math.min(size, total - k * size);
    /** The bucket is full when the layer holding its last byte has finished its backward step. */
    const ready = s.overlap ? Math.ceil(((k * size + bytes) / s.layerBytes) - 1e-9) * s.layerSeconds : backward;
    const start = Math.max(free, ready);
    const t = ringTime(bytes, s.gpus, s.bandwidth, s.latency);
    blocks.push({ lane: "comm", start, end: start + t, index: k + 1 });
    free = start + t;
    comm += t;
  }
  return { blocks, backward, comm, step: Math.max(backward, free), buckets };
}
