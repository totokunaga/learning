export type Size = { vocabulary: number; context: number; size: number; layers: number; heads: number };
export type Counts = { tokens: number; positions: number; attention: number; mlp: number; norms: number; total: number };

/** The weights of a GPT-2 style model. The table of tokens is used at both ends, so it counts once. */
export function countWeights({ vocabulary, context, size: d, layers }: Size): Counts {
  /** A matrix of weights and one bias for each output. */
  const linear = (from: number, to: number) => from * to + to;
  const tokens = vocabulary * d;
  const positions = context * d;
  /** Queries, keys, values, and the matrix that mixes the heads. */
  const attention = layers * 4 * linear(d, d);
  const mlp = layers * (linear(d, 4 * d) + linear(4 * d, d));
  /** Two in each block and one at the end, each with a gain and a bias. */
  const norms = (2 * layers + 1) * 2 * d;
  return { tokens, positions, attention, mlp, norms, total: tokens + positions + attention + mlp + norms };
}

export type Preset = "small" | "medium" | "large" | "xl";
const gpt2 = (layers: number, size: number, heads: number): Size => ({ vocabulary: 50_257, context: 1024, size, layers, heads });
export const PRESETS: Readonly<Record<Preset, Size>> = { small: gpt2(12, 768, 12), medium: gpt2(24, 1024, 16), large: gpt2(36, 1280, 20), xl: gpt2(48, 1600, 25) };
