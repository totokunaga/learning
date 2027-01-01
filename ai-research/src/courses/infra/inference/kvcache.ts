/** The KV cache of published models during generation, and the lower bound that memory bandwidth puts on decoding. */

export type ModelId = "opt-13b" | "llama-65b" | "gpt3-175b" | "mistral-7b" | "llama3-8b" | "llama3-70b" | "llama3-405b";

type Model = {
  name: string;
  year: number;
  params: number;
  layers: number;
  /** Query heads. */
  heads: number;
  /** Heads of keys and values. Equal to `heads` without grouped-query attention. */
  kvHeads: number;
  headDim: number;
  /** With sliding-window attention, each layer looks back only this many tokens, so the cache holds no more. */
  window?: number;
};

/** Shapes from each model's paper. */
export const MODELS: Readonly<Record<ModelId, Model>> = {
  "opt-13b": { name: "OPT-13B", year: 2022, params: 13e9, layers: 40, heads: 40, kvHeads: 40, headDim: 128 },
  "llama-65b": { name: "LLaMA 65B", year: 2023, params: 65.2e9, layers: 80, heads: 64, kvHeads: 64, headDim: 128 },
  "gpt3-175b": { name: "GPT-3 175B", year: 2020, params: 175e9, layers: 96, heads: 96, kvHeads: 96, headDim: 128 },
  "mistral-7b": { name: "Mistral 7B", year: 2023, params: 7.24e9, layers: 32, heads: 32, kvHeads: 8, headDim: 128, window: 4096 },
  "llama3-8b": { name: "Llama 3 8B", year: 2024, params: 8e9, layers: 32, heads: 32, kvHeads: 8, headDim: 128 },
  "llama3-70b": { name: "Llama 3 70B", year: 2024, params: 70e9, layers: 80, heads: 64, kvHeads: 8, headDim: 128 },
  "llama3-405b": { name: "Llama 3 405B", year: 2024, params: 405e9, layers: 126, heads: 128, kvHeads: 8, headDim: 128 },
};

/** Bytes of keys and values that one token adds: K and V, in every layer, for every KV head. */
export const kvPerToken = (m: Model, bytesPerValue = 2) => 2 * m.layers * m.kvHeads * m.headDim * bytesPerValue;

/** Tokens of one sequence whose keys and values stay in the cache: all of them, or the last `window` with sliding-window attention. */
export const cachedTokens = (m: Model, context: number) => Math.min(context, m.window ?? context);

/** The same model with one KV head per query head, as it would be without grouped-query attention. */
export const withoutGqa = (m: Model): Model => ({ ...m, kvHeads: m.heads });

type Serving = {
  /** Tokens of each sequence so far, prompt and output. */
  context: number;
  /** Sequences decoded together. */
  batch: number;
  /** Total memory and bandwidth of the GPUs the model is spread over. */
  memory: number;
  bandwidth: number;
};

type Load = { weights: number; cache: number; fits: boolean; maxBatch: number; stepSeconds: number; tokensPerSecond: number };

/**
 * Memory for 16-bit weights and the cache, and the fastest a decode step can be: every step reads all the weights and
 * all of the cache at least once, so it takes at least (weights + cache) / bandwidth. This ignores compute,
 * communication between GPUs, and memory for activations.
 */
export function serve(m: Model, s: Serving): Load {
  const weights = 2 * m.params;
  const perSeq = kvPerToken(m) * cachedTokens(m, s.context);
  const cache = perSeq * s.batch;
  const maxBatch = Math.max(0, Math.floor((s.memory - weights) / perSeq));
  const stepSeconds = (weights + cache) / s.bandwidth;
  return { weights, cache, fits: weights + cache <= s.memory, maxBatch, stepSeconds, tokensPerSecond: s.batch / stepSeconds };
}
