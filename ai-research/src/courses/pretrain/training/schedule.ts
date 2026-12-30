import type { Schedule } from "../shared/run";

/**
 * At or below this peak, 600 steps are too few: the loss is still falling when the run ends, and a constant rate ends
 * lower than a decay, because a decay only shortens steps that are already too short.
 */
export const SLOW_PEAK = 0.005;
/** A final validation loss above this means the rate never let the model settle. */
export const UNSETTLED = 2.5;
/** From this peak up, a constant rate leaves the loss bouncing well above what a decay reaches. */
export const BOUNCE_PEAK = 0.02;

/** What the schedule stage says about a finished run of the small letter model. */
export type Verdict = "slow" | "unsettled" | "bouncing" | "flat" | "decayed";

export function verdict(s: Schedule, val: number): Verdict {
  if (s.peak <= SLOW_PEAK) return "slow";
  if (val > UNSETTLED) return "unsettled";
  if (s.decay === "constant") return s.peak >= BOUNCE_PEAK ? "bouncing" : "flat";
  return "decayed";
}
