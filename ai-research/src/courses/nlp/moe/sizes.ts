export type Design = { experts: number; active: number; width: number };
/** The other sizes of Mixtral 8x7B, which stay fixed in the demo. */
const BASE = { d: 4096, layers: 32, vocabulary: 32_000, keyValue: 1024 };
export const MIXTRAL: Design = { experts: 8, active: 2, width: 14_336 };

/** The weights of a Mixtral style model when `used` of its experts count. */
function weights({ experts, width }: Design, used: number): number {
  const { d, layers, vocabulary, keyValue } = BASE;
  /** Queries and the output are d x d. Keys and values are narrower, because several heads share them. */
  const attention = 2 * d * d + 2 * d * keyValue;
  /** One expert is a SwiGLU MLP with three matrices. */
  const expert = 3 * d * width;
  const router = d * experts;
  const norms = 2 * d;
  return 2 * vocabulary * d + d + layers * (attention + used * expert + router + norms);
}
export const stored = (m: Design) => weights(m, m.experts);
export const usedPerToken = (m: Design) => weights(m, m.active);

export type Published = { name: string; year: number; total: number; active: number };
/** In billions of parameters, as the authors report them. */
export const PUBLISHED: readonly Published[] = [
  { name: "GLaM", year: 2021, total: 1200, active: 96.6 },
  { name: "Mixtral 8x7B", year: 2024, total: 46.7, active: 12.9 },
  { name: "DeepSeek-V3", year: 2024, total: 671, active: 37 },
  { name: "Qwen3-235B-A22B", year: 2025, total: 235, active: 22 },
  { name: "gpt-oss-120b", year: 2025, total: 116.8, active: 5.1 },
];
