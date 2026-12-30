import { BASE, Run, type Config } from "../shared/run";
import { countParameters } from "../shared/tinyLm";
import type { Fit } from "./fit";

/**
 * Two ladders of real runs of the tiny letter model. Along one, only the model grows: the hidden layer doubles from 2 to
 * 256 neurons, and every run takes 1,500 steps. Along the other, only the data grows: a model of 128 hidden neurons
 * trains for 25 to 3,200 steps, so it sees 800 to 102,400 examples. Each example is six letters and the letter after
 * them, so an example is one predicted letter, the toy's version of a token.
 */
export type Axis = "size" | "data";
type Rung = { x: number; config: Config };

const SIZE_STEPS = 1500;
const DATA_HIDDEN = 128;

export const LADDERS: Readonly<Record<Axis, readonly Rung[]>> = {
  size: [2, 4, 8, 16, 32, 64, 128, 256].map((hidden) => {
    const shape = { ...BASE.shape, hidden };
    return { x: countParameters(shape), config: { ...BASE, shape, steps: SIZE_STEPS, evalEvery: 0 } };
  }),
  data: [25, 50, 100, 200, 400, 800, 1600, 3200].map((steps) => ({
    x: steps * BASE.batch,
    config: {
      ...BASE,
      shape: { ...BASE.shape, hidden: DATA_HIDDEN },
      steps,
      evalEvery: 0,
      schedule: { ...BASE.schedule, warmup: Math.min(BASE.schedule.warmup, steps / 5) },
    },
  })),
};

/** How many rungs count as "small", trained before the student sees the prediction. */
export const SMALL = 4;

/** Trains one rung to the end and returns its validation loss. */
export function measure(r: Rung): number {
  const run = new Run(r.config);
  while (!run.done) run.step();
  return run.log.at(-1)!.val!;
}

/** A prediction within this of the measured loss counts as on target. */
export const CLOSE = 0.03;
/**
 * Why a law fitted to the small runs missed the largest one, from how far and which way it missed. "close" means it did
 * not. A floor fit that predicts too high has put its floor too high, which few points allow ("fewPoints"). Too low on
 * the data ladder means the largest runs read their text again and outgrow the model ("dataLimit"). Too low for a
 * straight line on the size ladder is the bend toward a floor ("bend").
 */
export type Why = "close" | "fewPoints" | "dataLimit" | "bend";
export function whyMissed(axis: Axis, kind: Fit["kind"], miss: number): Why {
  if (Math.abs(miss) < CLOSE) return "close";
  if (kind === "floor" && miss > 0) return "fewPoints";
  if (axis === "data") return "dataLimit";
  return kind === "line" ? "bend" : "fewPoints";
}
