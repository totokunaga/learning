import { BASE, type Config } from "../shared/run";
import { countParameters } from "../shared/tinyLm";

/**
 * IsoFLOP runs of the tiny letter model: for one compute budget, eight models of different sizes, each trained for as
 * many steps as the budget pays for. Training costs about 6 FLOPs per parameter per example, so a model with N
 * parameters that reads D examples costs C = 6 · N · D, and a model twice as large gets half the steps.
 */
export const HIDDEN = [2, 4, 8, 16, 32, 64, 128, 256] as const;
/** Budgets as shares of the run on the training page: 5,472 parameters reading 19,200 examples. */
export const BUDGETS = [1 / 16, 1 / 4, 1] as const;
export type Budget = (typeof BUDGETS)[number];

const BASE_N = countParameters(BASE.shape);
const BASE_D = BASE.steps * BASE.batch;

/** The FLOPs of a budget, by C = 6 · N · D. */
export const flopsOf = (budget: number) => 6 * BASE_N * BASE_D * budget;

export type Rung = { hidden: number; n: number; steps: number; d: number; config: Config };

export function rungsFor(budget: number): readonly Rung[] {
  return HIDDEN.map((hidden) => {
    const shape = { ...BASE.shape, hidden };
    const n = countParameters(shape);
    const steps = Math.max(10, Math.round((BASE_N * BASE.steps * budget) / n));
    return {
      hidden,
      n,
      steps,
      d: steps * BASE.batch,
      config: { ...BASE, shape, steps, evalEvery: 0, schedule: { ...BASE.schedule, warmup: Math.min(BASE.schedule.warmup, Math.round(steps / 5)) } },
    };
  });
}

/** The index of the lowest loss. */
export const bestOf = (losses: readonly number[]) => losses.reduce((b, v, i) => (v < losses[b]! ? i : b), 0);
