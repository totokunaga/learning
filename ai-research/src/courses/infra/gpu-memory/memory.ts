/** What training a transformer keeps in GPU memory. Byte counts follow the ZeRO paper and Korthikanti et al. (2022). */

export type ModelId = "gpt2-small" | "gpt2-xl" | "llama-7b" | "llama-13b" | "llama-65b";

export type Model = {
  name: string;
  year: number;
  params: number;
  layers: number;
  /** Width of the hidden vectors, h. */
  hidden: number;
  /** Attention heads, a. */
  heads: number;
  /** The context length the model was trained with. */
  seq: number;
};

/** Shapes from the GPT-2 release and the LLaMA paper. */
export const MODELS: Readonly<Record<ModelId, Model>> = {
  "gpt2-small": { name: "GPT-2 124M", year: 2019, params: 124e6, layers: 12, hidden: 768, heads: 12, seq: 1024 },
  "gpt2-xl": { name: "GPT-2 1.5B", year: 2019, params: 1.54e9, layers: 48, hidden: 1600, heads: 25, seq: 1024 },
  "llama-7b": { name: "LLaMA 7B", year: 2023, params: 6.7e9, layers: 32, hidden: 4096, heads: 32, seq: 2048 },
  "llama-13b": { name: "LLaMA 13B", year: 2023, params: 13.0e9, layers: 40, hidden: 5120, heads: 40, seq: 2048 },
  "llama-65b": { name: "LLaMA 65B", year: 2023, params: 65.2e9, layers: 80, hidden: 8192, heads: 64, seq: 2048 },
};

export type Precision = "fp32" | "mixed";
export type Optimizer = "sgd" | "momentum" | "adam";

export type Setup = {
  precision: Precision;
  optimizer: Optimizer;
  /** Sequences per step. */
  batch: number;
  /** Tokens per sequence. */
  seq: number;
  /** Keep each head's table of attention scores for the backward pass, or compute it again as FlashAttention does. */
  keepScores: boolean;
};

/** Numbers the optimizer keeps per weight: none for plain SGD, one for momentum, two for Adam. */
const SLOTS: Readonly<Record<Optimizer, number>> = { sgd: 0, momentum: 1, adam: 2 };

type PerParam = { weights: number; grads: number; optimizer: number };

/**
 * Bytes per parameter. Mixed precision stores 16-bit weights and gradients, but the optimizer also keeps a 32-bit copy
 * of the weights to update, so with Adam it costs 2 + 2 + 12 = 16 bytes, the same as plain 32-bit training.
 */
export function perParam(precision: Precision, optimizer: Optimizer): PerParam {
  const state = 4 * SLOTS[optimizer];
  return precision === "fp32" ? { weights: 4, grads: 4, optimizer: state } : { weights: 2, grads: 2, optimizer: 4 + state };
}

/**
 * Bytes one transformer layer keeps for the backward pass: s·b·h·(34 + 5·a·s/h) with 16-bit values (Korthikanti et
 * al., 2022). The second term is the tables of attention scores, which grow with the square of the length. With 32-bit
 * values the count roughly doubles. The embedding and the output layer are left out.
 */
export function layerActivations(m: Model, s: Setup): number {
  const { batch: b, seq } = s;
  const h = m.hidden;
  const scores = s.keepScores ? (5 * m.heads * seq) / h : 0;
  const bytes16 = seq * b * h * (34 + scores);
  return s.precision === "fp32" ? 2 * bytes16 : bytes16;
}

type Usage = { weights: number; grads: number; optimizer: number; activations: number };

export function usage(m: Model, s: Setup): Usage {
  const p = perParam(s.precision, s.optimizer);
  return { weights: m.params * p.weights, grads: m.params * p.grads, optimizer: m.params * p.optimizer, activations: m.layers * layerActivations(m, s) };
}

export const total = (u: Usage) => u.weights + u.grads + u.optimizer + u.activations;

/** The parts that take the most bytes. Several when they are the same size, as weights and gradients are in 32-bit training. */
export function largest(u: Usage): { parts: (keyof Usage)[]; bytes: number } {
  const bytes = Math.max(u.weights, u.grads, u.optimizer, u.activations);
  return { parts: (["weights", "grads", "optimizer", "activations"] as const).filter((k) => u[k] === bytes), bytes };
}

/** The most sequences per step that still fit in `capacity` bytes. Zero when even the weights and their state do not. */
export function largestBatch(m: Model, s: Setup, capacity: number): number {
  const fixed = usage(m, { ...s, batch: 0 });
  const one = m.layers * layerActivations(m, { ...s, batch: 1 });
  return Math.max(0, Math.floor((capacity - total(fixed)) / one));
}
