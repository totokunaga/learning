import { sigmoid } from "../../../lib/math";
import type { Tiny } from "../../nlp/transformer/tiny";
import { addInto, ascend, logProbGrad } from "../shared/policy";
import { answerLogProbs } from "../shared/tinyChat";

export const BETAS = [0.1, 0.5, 1] as const;
export type Beta = (typeof BETAS)[number];
export const DPO_STEP = 0.006;

const sum = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

/** The DPO loss −log σ(β · margin) as a function of the margin, for the chart. */
export const dpoCurve = (margin: number, beta: Beta) => -Math.log(sigmoid(beta * margin));

/** Where one pair stands: how far each answer's log-probability has moved from the reference, and the loss. */
export function dpoState(m: Tiny, ref: Tiny, prompt: readonly number[], chosen: readonly number[], rejected: readonly number[], beta: Beta) {
  const dw = sum(answerLogProbs(m, prompt, chosen)) - sum(answerLogProbs(ref, prompt, chosen));
  const dl = sum(answerLogProbs(m, prompt, rejected)) - sum(answerLogProbs(ref, prompt, rejected));
  const margin = dw - dl;
  return {
    dw,
    dl,
    margin,
    loss: dpoCurve(margin, beta),
    /** How hard this pair still pushes: σ(−β · margin). It fades as the margin grows. */
    weight: sigmoid(-beta * margin),
    /** The implicit rewards β · log π / π_ref that DPO assigns. */
    rewards: [beta * dw, beta * dl] as const,
  };
}

/**
 * One step down the DPO loss on one pair. Its gradient is −β σ(−β · margin) times the gradient of
 * (log π(chosen) − log π(rejected)), so the step raises the chosen answer and lowers the rejected one, more strongly
 * while the margin is small. As in the RL page, the step has a fixed length, scaled by the pair's weight.
 */
export function dpoStep(m: Tiny, ref: Tiny, prompt: readonly number[], chosen: readonly number[], rejected: readonly number[], beta: Beta): void {
  const { weight } = dpoState(m, ref, prompt, chosen, rejected, beta);
  const g = logProbGrad(m, prompt, chosen);
  addInto(g, logProbGrad(m, prompt, rejected), -1);
  ascend(m, g, DPO_STEP * weight * 2);
}
