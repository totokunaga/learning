import { gaussian, rng, softmax } from "../../../lib/math";

/** Four arms with made-up average rewards. Every pull adds noise with a standard deviation of 1. */
export const MEANS = [1, 2, 1.5, 0.5] as const;
export const BEST = 1;
export const STEPS = 300;
export const RUNS = 40;
export const RATE = 0.1;

export type Method = "plain" | "baseline";
export type Curve = {
  /** The chance of pulling the best arm after each step, averaged over the runs. */
  best: number[];
  /** Runs that ended with less than a 10% chance of the best arm. */
  stuck: number;
  /** The typical size of the number each update is multiplied by: R, or R − b. */
  spread: number;
};

/**
 * REINFORCE on a softmax over the four arms. After pulling arm a with reward R, each preference θₖ moves by
 * rate · (R − b) · (1[k = a] − πₖ), the gradient of log π(a). With a baseline, b is a running average of the rewards,
 * started at the first one; without, b = 0.
 */
export function pull(method: Method, offset: number, seed: number): { best: number[]; adv: number[] } {
  const rand = rng(seed);
  const theta = MEANS.map(() => 0);
  let b = 0;
  const best: number[] = [];
  const adv: number[] = [];
  for (let s = 0; s < STEPS; s++) {
    const p = softmax(theta);
    let u = rand();
    let a = p.length - 1;
    for (let k = 0; k < p.length; k++)
      if ((u -= p[k]!) < 0) {
        a = k;
        break;
      }
    const reward = MEANS[a]! + offset + gaussian(rand);
    if (s === 0) b = reward;
    const A = method === "baseline" ? reward - b : reward;
    if (method === "baseline") b += 0.1 * (reward - b);
    adv.push(A);
    theta.forEach((_, k) => (theta[k]! += RATE * A * ((k === a ? 1 : 0) - p[k]!)));
    best.push(softmax(theta)[BEST]!);
  }
  return { best, adv };
}

export function curve(method: Method, offset: number): Curve {
  const runs = Array.from({ length: RUNS }, (_, i) => pull(method, offset, i + 1));
  return {
    best: Array.from({ length: STEPS }, (_, t) => runs.reduce((s, r) => s + r.best[t]!, 0) / RUNS),
    stuck: runs.filter((r) => r.best.at(-1)! < 0.1).length,
    spread: Math.sqrt(runs.flatMap((r) => r.adv).reduce((s, a) => s + a * a, 0) / (RUNS * STEPS)),
  };
}
