import { Tape } from "../../nlp/shared/grad";
import { run, tables, type Tiny } from "../../nlp/transformer/tiny";
import { chatsFor } from "../sft/tune";
import { answerLogProbs, type Base, cloneModel, nextProbs, tuner } from "./tinyChat";
import { TUNED, type World } from "./world";

/**
 * The starting policy of the RL pages: the base model after only 40 steps of SFT on the six color chats. It follows the
 * template, but on some held-out things it is still unsure of the color, so its samples differ.
 */
export const POLICY_STEPS = 40;
export function policyTrainer(base: Base) {
  const model = cloneModel(base.model);
  return { model, step: tuner(model, chatsFor(base, "careful"), 0.003) };
}
export function trainPolicy(base: Base): Tiny {
  const t = policyTrainer(base);
  for (let i = 0; i < POLICY_STEPS; i++) t.step();
  return t.model;
}

const entropy = (p: readonly number[]) => -p.reduce((s, x) => s + (x > 0 ? x * Math.log(x) : 0), 0);

/** The held-out things whose color the policy is least sure of, most unsure first. */
export function unsureThings(m: Tiny, world: World, n: number): string[] {
  return world.colors
    .slice(TUNED)
    .map(([thing]) => ({ thing, h: entropy(nextProbs(m, world.ask(world.say.question(thing)))) }))
    .sort((a, b) => b.h - a.h)
    .slice(0, n)
    .map((x) => x.thing);
}

/** KL(p ‖ q) in nats. */
export const kl = (p: readonly number[], q: readonly number[]) => p.reduce((s, x, i) => s + (x > 0 ? x * Math.log(x / q[i]!) : 0), 0);

/** log π(answer) − log π_ref(answer): how much more likely the policy finds this answer than the reference does. */
export const logRatio = (m: Tiny, ref: Tiny, prompt: readonly number[], answer: readonly number[]) => {
  const [a, b] = [answerLogProbs(m, prompt, answer), answerLogProbs(ref, prompt, answer)];
  return a.reduce((s, x, i) => s + x - b[i]!, 0);
};

/** The gradient of log π(answer | prompt) for every table of the model, as copies. Leaves the model's own gradients at 0. */
export function logProbGrad(m: Tiny, prompt: readonly number[], answer: readonly number[]): Float64Array[] {
  const tape = new Tape();
  const ids = [...prompt, ...answer];
  const targets = ids.slice(1).map((t, i) => (i >= prompt.length - 1 ? t : -1));
  tape.backward(tape.loss(run(m, ids.slice(0, -1), tape).logits, targets));
  // The loss is the mean of −log p over the answer's tokens, so the sum of log p has −n times its gradient.
  return tables(m).map((p) => {
    const g = p.g.map((x) => -answer.length * x);
    p.g.fill(0);
    return g;
  });
}

/** Moves every weight a distance `size` along the direction of `grads` (an ascent step). */
export function ascend(m: Tiny, grads: readonly Float64Array[], size: number): void {
  const norm = Math.sqrt(grads.reduce((s, g) => s + g.reduce((t, x) => t + x * x, 0), 0));
  if (!norm) return;
  tables(m).forEach((p, k) => {
    const g = grads[k]!;
    for (let i = 0; i < p.v.length; i++) p.v[i]! += (size * g[i]!) / norm;
  });
}

/** Adds `scale` times `b` into `a`, table by table. */
export const addInto = (a: Float64Array[], b: readonly Float64Array[], scale: number) => a.forEach((g, k) => g.forEach((_, i) => (g[i]! += scale * b[k]![i]!)));

/**
 * One REINFORCE step on one sampled answer: every weight moves along the gradient of the answer's log-probability,
 * times the sign of `advantage`. To keep the toy steady, the step always has the length `size` times |advantage|,
 * whatever the gradient's own length.
 */
export function reinforce(m: Tiny, prompt: readonly number[], answer: readonly number[], advantage: number, size: number): void {
  ascend(m, logProbGrad(m, prompt, answer), size * advantage);
}
