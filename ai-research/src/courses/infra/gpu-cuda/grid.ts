import { range } from "../../../lib/math";

/** Real NVIDIA GPUs group 32 threads into a warp. The demo uses 4, so that a whole launch fits on the screen. */
export const REAL_WARP = 32;
export const DEMO_WARP = 4;

export type Slot = {
  block: number;
  /** The thread's number inside its block, `threadIdx.x`. */
  thread: number;
  /** Which warp of its block the thread belongs to. */
  warp: number;
  /** The element it computes: blockIdx.x * blockDim.x + threadIdx.x. */
  index: number;
  /** False when `index` is past the end of the data, so the kernel's `if (i < n)` skips it. */
  active: boolean;
};

type Launch = { blocks: number; perBlock: number; warpsPerBlock: number; slots: readonly Slot[]; idle: number };

/** The launch of the vector-add kernel: enough blocks of `perBlock` threads to cover `n` elements. */
export function launch(n: number, perBlock: number, warp = DEMO_WARP): Launch {
  const blocks = Math.ceil(n / perBlock);
  const slots = range(blocks * perBlock).map((k): Slot => {
    const block = Math.floor(k / perBlock);
    const thread = k % perBlock;
    const index = block * perBlock + thread;
    return { block, thread, warp: Math.floor(thread / warp), index, active: index < n };
  });
  return { blocks, perBlock, warpsPerBlock: Math.ceil(perBlock / warp), slots, idle: slots.filter((s) => !s.active).length };
}

/** The threads in this slot's warp whose i is n or more, as the first and the last thread number. Null when all have work. */
export function idleInWarp(s: Slot, n: number, perBlock: number, warp = DEMO_WARP): readonly [number, number] | null {
  const first = s.warp * warp;
  const last = Math.min(perBlock, first + warp) - 1;
  const from = Math.max(first, n - s.block * perBlock);
  return from <= last ? [from, last] : null;
}

/** The thread that computes element `i`. */
export const owner = (i: number, perBlock: number) => ({ block: Math.floor(i / perBlock), thread: i % perBlock });
