import { mean, rng } from "../../../lib/math";
import type { Tiny } from "../../nlp/transformer/tiny";
import { addInto, ascend, logProbGrad, policyTrainer } from "../shared/policy";
import { type Base, cloneModel, nextProbs, sampleAnswer } from "../shared/tinyChat";
import type { World } from "../shared/world";
import { advantages } from "../preference/grpo";

/** pass@k from n samples of which c were right, as Chen and others (2021) compute it: 1 − C(n−c, k) / C(n, k). */
export function passAtK(n: number, c: number, k: number): number {
  if (n - c < k) return 1;
  let none = 1;
  for (let i = n - c + 1; i <= n; i++) none *= 1 - k / i;
  return 1 - none;
}

/** One exam question: a prompt and the one word a program accepts as the start of the answer. */
export type Question = { kind: "color" | "sound"; subject: string; prompt: number[]; want: number; word: string };

/** The exam: every color question, then every sound question. The chats in SFT only ever asked about colors. */
export function exam(world: World): Question[] {
  return [
    ...world.colors.map(([t, c]) => ({ kind: "color" as const, subject: t, prompt: world.ask(world.say.question(t)), want: world.id(c), word: c })),
    ...world.sounds.map(([a, s]) => ({ kind: "sound" as const, subject: a, prompt: world.ask(world.say.soundQuestion(a)), want: world.id(s), word: s })),
  ];
}

/** The reward a program gives: 1 when the answer starts with the right word, else 0. */
export const verified = (q: Question, ids: readonly number[]) => (ids[0] === q.want ? 1 : 0);

/** The chance that one sample starts with the right word. */
export const chance = (m: Tiny, q: Question) => nextProbs(m, q.prompt)[q.want]!;

/** SFT stops once the average first-try chance over the exam's color questions reaches this, or after MAX_SFT steps. */
export const START_TARGET = 0.5;
export const MAX_SFT = 40;
/** RL rounds; each one samples a group for every question and takes one GRPO-style step on it. */
export const RL_ROUNDS = 20;
export const GROUP = 8;
export const RL_STEP = 0.01;
/** Samples per question when measuring pass@k. Chen and others used 200. */
export const SAMPLES = 32;

/** One GRPO-style round over the exam, without clipping or KL. Returns how many groups had every reward equal. */
export function rlRound(m: Tiny, world: World, questions: readonly Question[], rand: () => number): number {
  let flat = 0;
  for (const q of questions) {
    const ids = Array.from({ length: GROUP }, () => sampleAnswer(m, world, q.prompt, rand).ids);
    const adv = advantages(ids.map((a) => verified(q, a)));
    if (adv.every((a) => a === 0)) {
      flat++;
      continue;
    }
    const total = logProbGrad(m, q.prompt, ids[0]!).map((g) => g.fill(0));
    ids.forEach((a, i) => adv[i] && addInto(total, logProbGrad(m, q.prompt, a), adv[i]! / GROUP));
    ascend(m, total, (RL_STEP * adv.reduce((s, a) => s + Math.abs(a), 0)) / GROUP);
  }
  return flat;
}

/**
 * Short SFT until the start model gets about half the color questions right on the first try, then RL with a
 * checkable reward on the whole exam. One step is one SFT step or one RL round.
 */
export function rlvrTrainer(base: Base) {
  const { world } = base;
  const questions = exam(world);
  const colors = questions.filter((q) => q.kind === "color");
  const sft = policyTrainer(base);
  const rand = rng(5);
  const run = { start: null as Tiny | null, rl: null as Tiny | null, sftSteps: 0, rounds: 0, flatGroups: 0 };
  return {
    run,
    step() {
      if (!run.start) {
        sft.step();
        run.sftSteps++;
        if (run.sftSteps >= MAX_SFT || mean(colors.map((q) => chance(sft.model, q))) >= START_TARGET) {
          run.start = cloneModel(sft.model);
          run.rl = cloneModel(sft.model);
        }
      } else if (run.rounds < RL_ROUNDS) {
        run.flatGroups += rlRound(run.rl!, world, questions, rand);
        run.rounds++;
      }
    },
  };
}
export const RLVR_STEPS = MAX_SFT + RL_ROUNDS;

/** Which of `n` real samples of one question were right. */
export const sampleQuestion = (m: Tiny, world: World, q: Question, n: number, rand: () => number) =>
  Array.from({ length: n }, () => verified(q, sampleAnswer(m, world, q.prompt, rand).ids) === 1);

/** For each question, which of `n` real samples were right. */
export function sampleExam(m: Tiny, world: World, questions: readonly Question[], n: number, seed: number): boolean[][] {
  const rand = rng(seed);
  return questions.map((q) => sampleQuestion(m, world, q, n, rand));
}

/** pass@k averaged over the questions, for k = 1 … n. */
export function curve(results: readonly (readonly boolean[])[]): [number, number][] {
  const n = results[0]!.length;
  const counts = results.map((r) => r.filter(Boolean).length);
  return Array.from({ length: n }, (_, i) => [i + 1, mean(counts.map((c) => passAtK(n, c, i + 1)))] as [number, number]);
}

/** Questions answered right at least once. */
export const solved = (results: readonly (readonly boolean[])[]) => results.map((r) => r.some(Boolean));
