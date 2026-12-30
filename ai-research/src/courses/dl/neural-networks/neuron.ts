import { sigmoid } from "../../../lib/math";

export type V2 = readonly [number, number];
export type Neuron = { readonly w1: number; readonly w2: number; readonly b: number };

export const total = (n: Neuron, [x1, x2]: V2) => n.w1 * x1 + n.w2 * x2 + n.b;
export const fire = (n: Neuron, x: V2) => sigmoid(total(n, x));

/** The four inputs that two switches can give. */
export const CORNERS: readonly V2[] = [[0, 0], [0, 1], [1, 0], [1, 1]];

export type RuleId = "and" | "or" | "xor";
export const RULES: Readonly<Record<RuleId, readonly (0 | 1)[]>> = {
  and: [0, 0, 0, 1],
  or: [0, 1, 1, 1],
  xor: [0, 1, 1, 0],
};

/** Which corners the neuron answers correctly. Exactly one half counts as no answer. */
export const correct = (n: Neuron, rule: RuleId) => CORNERS.map((c, i) => (RULES[rule][i] ? fire(n, c) > 0.5 : fire(n, c) < 0.5));
