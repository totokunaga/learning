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

export type Launch = { blocks: number; perBlock: number; warpsPerBlock: number; slots: readonly Slot[]; idle: number };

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

/** The thread that computes element `i`. */
export const owner = (i: number, perBlock: number) => ({ block: Math.floor(i / perBlock), thread: i % perBlock });
