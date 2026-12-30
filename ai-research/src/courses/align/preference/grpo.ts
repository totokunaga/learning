import { rng } from "../../../lib/math";
import type { Tiny } from "../../nlp/transformer/tiny";
import { addInto, ascend, logProbGrad } from "../shared/policy";
import { nextProbs, sampleAnswer } from "../shared/tinyChat";
import type { World } from "../shared/world";

export const GROUP_SIZES = [4, 8, 16] as const;
export type GroupSize = (typeof GROUP_SIZES)[number];
export const GRPO_STEP = 0.01;

export type Member = { ids: number[]; reward: number; advantage: number };

/** A checkable reward: 1 when the answer's first word is the thing's color, else 0. */
export const rewardOf = (world: World, thing: string, ids: readonly number[]) => {
  const color = world.colors.find(([t]) => t === thing)![1];
  return ids[0] === world.id(color) ? 1 : 0;
};

/** Advantages as GRPO computes them: each reward minus the group's mean, divided by the group's standard deviation. */
export function advantages(rewards: readonly number[]): number[] {
  const mean = rewards.reduce((s, r) => s + r, 0) / rewards.length;
  const sd = Math.sqrt(rewards.reduce((s, r) => s + (r - mean) ** 2, 0) / rewards.length);
  return rewards.map((r) => (sd > 0 ? (r - mean) / sd : 0));
}

export function sampleGroup(m: Tiny, world: World, thing: string, size: GroupSize, seed: number): Member[] {
  const rand = rng(seed);
  const prompt = world.ask(world.say.question(thing));
  const ids = Array.from({ length: size }, () => sampleAnswer(m, world, prompt, rand).ids);
  const rewards = ids.map((a) => rewardOf(world, thing, a));
  const adv = advantages(rewards);
  return ids.map((a, i) => ({ ids: a, reward: rewards[i]!, advantage: adv[i]! }));
}

/** One GRPO-style step without clipping: the average over the group of advantage × the gradient of each answer's log-probability. */
export function grpoStep(m: Tiny, world: World, thing: string, group: readonly Member[]): void {
  const prompt = world.ask(world.say.question(thing));
  const total = m.blocks.length ? logProbGrad(m, prompt, group[0]!.ids).map((g) => g.fill(0)) : [];
  for (const a of group) if (a.advantage !== 0) addInto(total, logProbGrad(m, prompt, a.ids), a.advantage / group.length);
  const size = group.reduce((s, a) => s + Math.abs(a.advantage), 0) / group.length;
  ascend(m, total, GRPO_STEP * size);
}

/** The chance that the answer starts with the right color. */
export const chanceRight = (m: Tiny, world: World, thing: string) => {
  const color = world.colors.find(([t]) => t === thing)![1];
  return nextProbs(m, world.ask(world.say.question(thing)))[world.id(color)]!;
};
