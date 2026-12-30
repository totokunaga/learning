import { start } from "../shared/tinyLm";
import { BASE, batchGradient, type Config } from "../shared/run";

/** The pretend GPU of the demo holds this many examples at once. */
export const FITS = 8;
export const BATCHES = [8, 32, 128] as const;
export type BatchSize = (typeof BATCHES)[number];
/** Every run reads the same number of examples, whatever its batch size. */
export const EXAMPLES = 19_200;

/** A run that reads `EXAMPLES` examples in batches of `batch`, made of micro-batches that fit. */
export const configFor = (batch: BatchSize): Config => {
  const steps = EXAMPLES / batch;
  return { ...BASE, batch, micro: Math.min(FITS, batch), steps, evalEvery: Math.round(steps / 12), schedule: { ...BASE.schedule, peak: 0.02, warmup: Math.round((30 * 32) / batch) } };
};

/** The largest difference between the gradient added up from micro-batches and the gradient of the whole batch at once. */
export function accumulationGap(batch: BatchSize): number {
  const c = configFor(batch);
  const p = start(c.shape, c.seed);
  const parts = batchGradient(c, p, 0).grad;
  const whole = batchGradient({ ...c, micro: batch }, p, 0).grad;
  return parts.reduce((m, g, i) => Math.max(m, Math.abs(g - whole[i]!)), 0);
}
