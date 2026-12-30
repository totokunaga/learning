import type { Tiny } from "../../nlp/transformer/tiny";
import { kl, logRatio, reinforce } from "../shared/policy";
import { answerLogProbs, nextProbs } from "../shared/tinyChat";
import type { World } from "../shared/world";

/** How far each push moves the weights. */
export const PUSH = 0.008;
export const BETAS = [0, 0.5] as const;
export type Beta = (typeof BETAS)[number];

/** One sampled answer as the stage shows it: each word with its probability under the policy and under the reference. */
export function answerView(m: Tiny, ref: Tiny, world: World, prompt: readonly number[], answer: readonly number[]) {
  const [now, before] = [answerLogProbs(m, prompt, answer), answerLogProbs(ref, prompt, answer)];
  return {
    words: answer.map((i) => world.words[i]!),
    now: now.map(Math.exp),
    before: before.map(Math.exp),
    whole: Math.exp(now.reduce((s, x) => s + x, 0)),
    wholeBefore: Math.exp(before.reduce((s, x) => s + x, 0)),
    ratio: logRatio(m, ref, prompt, answer),
    drift: kl(nextProbs(m, prompt), nextProbs(ref, prompt)),
  };
}

/** The chance of each color as the first word of the answer. */
export function firstColors(m: Tiny, world: World, prompt: readonly number[]) {
  const p = nextProbs(m, prompt);
  const colors = [...new Set(world.colors.map(([, c]) => c))];
  return colors.map((c) => ({ color: c, p: p[world.id(c)]! }));
}

/** The number REINFORCE multiplies the step by: the reward, minus β times how far this answer has moved from the reference. */
export const shaped = (reward: number, beta: Beta, ratio: number) => reward - beta * ratio;

export function push(m: Tiny, ref: Tiny, prompt: readonly number[], answer: readonly number[], reward: number, beta: Beta): number {
  const a = shaped(reward, beta, logRatio(m, ref, prompt, answer));
  reinforce(m, prompt, answer, a, PUSH);
  return a;
}
