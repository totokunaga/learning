/** How many tokens one update of data-parallel training uses. */

export type Layout = {
  gpus: number;
  /** GPUs that one copy of the model is split across. One when the model fits on one GPU. */
  gpusPerCopy: number;
  /** Sequences each copy processes in one forward and backward pass. */
  sequencesPerCopy: number;
  /** Passes whose gradients are added up before one update. */
  accumulation: number;
  tokensPerSequence: number;
};

export type GlobalBatch = { copies: number; sequences: number; tokens: number };

export function globalBatch(l: Layout): GlobalBatch {
  const copies = Math.floor(l.gpus / l.gpusPerCopy);
  const sequences = copies * l.sequencesPerCopy * l.accumulation;
  return { copies, sequences, tokens: sequences * l.tokensPerSequence };
}

/** Llama 3 405B on 16,384 H100s, from Table 4 of the Llama 3 paper (2024): 128 GPUs hold one copy, 128 copies. */
export const LLAMA3: Layout = { gpus: 16384, gpusPerCopy: 128, sequencesPerCopy: 16, accumulation: 1, tokensPerSequence: 8192 };

/** Seconds that `flops` of work take on `gpus` GPUs that each sustain `flopsPerGpu` per second. */
export const trainingSeconds = (flops: number, gpus: number, flopsPerGpu: number) => flops / (gpus * flopsPerGpu);
