import { gaussian, rng } from "../../../lib/math";
import type { Node } from "../../nlp/shared/grad";
import { Tape } from "../../nlp/shared/grad";
import type { Tiny } from "../../nlp/transformer/tiny";
import { type Base, cloneModel, greedy, lossOn, loraSize, merge, newLora, nextProbs, tuner, type Lora, adapted } from "../shared/tinyChat";
import { BOT, END, type Example, TUNED, USER, type World } from "../shared/world";
import type { Mat } from "./lowRank";

export type Task = "colors" | "sounds";
export const RANKS = [1, 2, 4, 8] as const;
export type Rank = (typeof RANKS)[number];
/** As in Hu and others (2021), α stays the same for every rank, and the update is scaled by α / r. */
export const ALPHA = 4;
export const RATE = 0.005;
export const STEPS = 160;
export const EVERY = 8;
/** LoRA on the query and value matrices of both blocks, the choice of the LoRA paper. */
export const TARGETS = ["q", "v"] as const;
export const FULL_RATE = 0.003;

const chat = (world: World, question: readonly string[], answer: readonly string[]): Example => {
  const prompt = [USER, ...question, BOT];
  const end = [...answer, END];
  return { ids: [...prompt, ...end].map(world.id), learn: [...prompt.map(() => false), ...end.map(() => true)] };
};

/** Six chats about colors, or four about animal sounds. */
export function taskChats(world: World, task: Task): Example[] {
  return task === "colors"
    ? world.colors.slice(0, TUNED).map(([t, c]) => chat(world, world.say.question(t), world.say.answer(c)))
    : world.sounds.slice(1, 5).map(([a, s]) => chat(world, world.say.soundQuestion(a), world.say.answer(s)));
}

/** One question from each task's chats: the second thing, and the second animal. */
export const probeQuestions = (world: World): Readonly<Record<Task, readonly string[]>> => ({
  colors: world.say.question(world.colors[1]![0]),
  sounds: world.say.soundQuestion(world.sounds[1]![0]),
});
export const probeAnswers = (world: World): Readonly<Record<Task, string>> => ({ colors: world.colors[1]![1], sounds: world.sounds[1]![1] });

/** A trained adapter: its two thin matrices per target, and the embeddings it learned for the template's tokens. */
export type Adapter = { rank: Rank; lora: Lora; model: Tiny; curve: (readonly [number, number])[] };

/** Trains one adapter for each rank, one after another, on a frozen copy of the base model. */
export function adapterRuns(base: Base, task: Task) {
  const { world } = base;
  const data = taskChats(world, task);
  const special = [USER, BOT, END].map(world.id);
  const runs: Adapter[] = [];
  let current: { adapter: Adapter; step: () => void; done: number } | null = null;
  const next = () => {
    const rank = RANKS[runs.length]!;
    const model = cloneModel(base.model);
    const lora = newLora(base.model, rank, ALPHA, TARGETS, 7);
    const adapter: Adapter = { rank, lora, model, curve: [[0, lossOn(model, data)]] };
    current = { adapter, step: tuner(model, data, RATE, lora, special), done: 0 };
  };
  return {
    runs,
    step: () => {
      if (!current) next();
      const c = current!;
      c.step();
      c.done++;
      if (c.done % EVERY === 0) c.adapter.curve.push([c.done, lossOn(merge(c.adapter.model, c.adapter.lora), data)]);
      if (c.done === STEPS) {
        runs.push(c.adapter);
        current = null;
      }
    },
  };
}
export const TOTAL_STEPS = STEPS * RANKS.length;

/** The model as it runs with the adapter beside it. The code stores W as inputs × outputs, the transpose of the paper's, so B·A appears here as A·B. */
export const withAdapter = (a: Adapter): Tiny => adapted(a.model, a.lora, new Tape());

/** The numbers an adapter trains: A and B, plus 16 numbers for each of the 3 template tokens. */
export const trainedNumbers = (a: Adapter) => loraSize(a.lora) + 3 * a.model.tokens.c;

export const answerOf = (m: Tiny, world: World, question: readonly string[]) => greedy(m, world, world.ask(question)).map((i) => world.words[i]!);

/** The largest gap between any next-token probability with the adapter beside the model and with it merged in. */
export function mergeGap(a: Adapter, world: World, question: readonly string[]): number {
  const [beside, merged] = [nextProbs(withAdapter(a), world.ask(question)), nextProbs(merge(a.model, a.lora), world.ask(question))];
  return Math.max(...beside.map((p, i) => Math.abs(p - merged[i]!)));
}

/** True when no number of the base model's matrices changed. */
export function baseUntouched(base: Base, a: Adapter): boolean {
  return a.model.blocks.every((b, i) => (Object.keys(b) as (keyof typeof b)[]).every((k) => b[k].v.every((x, j) => x === base.model.blocks[i]![k].v[j])));
}

/** A real update for the stage: how one matrix changed during full fine-tuning, as rows × columns. */
export function updateOf(before: Node, after: Node): Mat {
  return Array.from({ length: before.r }, (_, r) => Array.from({ length: before.c }, (_, c) => after.v[r * before.c + c]! - before.v[r * before.c + c]!));
}

/** Random numbers of the same shape and overall size, for comparison. */
export function randomLike(m: Mat, seed: number): Mat {
  const rand = rng(seed);
  const raw = m.map((row) => row.map(() => gaussian(rand)));
  const size = (x: Mat) => Math.sqrt(x.flat().reduce((s, v) => s + v * v, 0));
  const k = size(m) / size(raw);
  return raw.map((row) => row.map((v) => v * k));
}

/** Full fine-tuning of every weight on the color chats, to get a real update to look at. */
export function fullRun(base: Base) {
  const model = cloneModel(base.model);
  return { model, step: tuner(model, taskChats(base.world, "colors"), FULL_RATE) };
}
