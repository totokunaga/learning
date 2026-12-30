import { gaussian, rng } from "../../../lib/math";

/**
 * A made-up world of answers with two traits, how helpful and how long, each measured from the starting policy's
 * average in units of its spread. People like helpful answers of normal length (`gold`). The reward model, trained on
 * labels that favored long answers, gives length as much credit as help (`proxy`).
 */
export const GOLD_HELP = 1.5;
export const gold = (help: number, length: number) => GOLD_HELP * help - 0.5 * length * length;
export const PROXY = { help: 1, length: 1 } as const;
export const proxy = (help: number, length: number) => PROXY.help * help + PROXY.length * length;

export const STEPS = 200;
const BATCH = 64;
const RATE = 0.02;
export const BETAS = [0, 0.5, 2] as const;
export type Beta = (typeof BETAS)[number];

export type Point = {
  step: number;
  /** The average proxy and gold reward of the policy's answers, and its KL from the starting policy in nats. */
  proxy: number;
  gold: number;
  kl: number;
  help: number;
  length: number;
};

/**
 * REINFORCE on a policy that draws each trait from a normal distribution with spread 1 around its mean μ. The reward is
 * the proxy minus β times log π(x) / π₀(x), with the batch average as the baseline. The averages in each point are
 * exact for the current μ; the training itself uses only samples.
 */
export function optimize(beta: Beta, seed = 5): Point[] {
  const rand = rng(seed);
  const mu = { help: 0, length: 0 };
  const point = (step: number): Point => ({
    step,
    proxy: proxy(mu.help, mu.length),
    gold: GOLD_HELP * mu.help - 0.5 * (mu.length * mu.length + 1),
    kl: (mu.help * mu.help + mu.length * mu.length) / 2,
    help: mu.help,
    length: mu.length,
  });
  const out = [point(0)];
  for (let s = 1; s <= STEPS; s++) {
    const xs = Array.from({ length: BATCH }, () => ({ help: mu.help + gaussian(rand), length: mu.length + gaussian(rand) }));
    // log π(x) − log π₀(x) for two unit normals: μ·x − |μ|²/2.
    const rewards = xs.map((x) => proxy(x.help, x.length) - beta * (mu.help * x.help + mu.length * x.length - (mu.help ** 2 + mu.length ** 2) / 2));
    const b = rewards.reduce((a, r) => a + r, 0) / BATCH;
    const g = xs.reduce((acc, x, i) => ({ help: acc.help + (rewards[i]! - b) * (x.help - mu.help), length: acc.length + (rewards[i]! - b) * (x.length - mu.length) }), { help: 0, length: 0 });
    mu.help += (RATE * g.help) / BATCH;
    mu.length += (RATE * g.length) / BATCH;
    out.push(point(s));
  }
  return out;
}

/** The step at which the gold reward was highest. */
export const peak = (run: readonly Point[]) => run.reduce((best, p) => (p.gold > best.gold ? p : best), run[0]!);
/** Answer length in words, for a starting average of 80 words and a spread of 30. */
export const words = (length: number) => Math.round(80 + 30 * length);
