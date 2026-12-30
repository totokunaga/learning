import { sampleIndex } from "../../../lib/math";

/** The knobs of sampling. topK 0, topP 1, and minP 0 each turn that rule off. Temperature 0 means greedy. */
export type Settings = { readonly temperature: number; readonly topK: number; readonly topP: number; readonly minP: number };
export const PLAIN: Settings = { temperature: 1, topK: 0, topP: 1, minP: 0 };

/** Which rule removed a word, or null if it is still in the running. */
export type Cut = "temperature" | "k" | "p" | "min" | null;
export type Shaped = {
  /** The chances after temperature, before any word is cut. */
  readonly scaled: Float64Array;
  /** The chances a word is actually drawn with: cut words get 0 and the rest are scaled up to add to 1. */
  readonly final: Float64Array;
  readonly cut: readonly Cut[];
};

const softmax = (z: ArrayLike<number>) => {
  let max = -Infinity;
  for (let i = 0; i < z.length; i++) max = Math.max(max, z[i]!);
  const e = Float64Array.from(z, (x) => Math.exp(x - max));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
const renormalize = (p: Float64Array, cut: readonly Cut[]) => {
  const out = p.map((x, i) => (cut[i] ? 0 : x));
  const s = out.reduce((a, b) => a + b, 0);
  return out.map((x) => x / s);
};

/**
 * The order of Hugging Face's `generate`: temperature, then top-k, then top-p, then min-p. Each later rule sees the
 * chances left by the earlier ones, scaled back up to add to 1.
 */
export function shape(logits: ArrayLike<number>, s: Settings): Shaped {
  const n = logits.length;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => logits[b]! - logits[a]! || a - b);
  const cut: Cut[] = new Array<Cut>(n).fill(null);
  if (s.temperature <= 0) {
    // The limit of a temperature going to 0: all of the chance goes to the top word.
    const scaled = new Float64Array(n);
    scaled[order[0]!] = 1;
    order.slice(1).forEach((i) => (cut[i] = "temperature"));
    return { scaled, final: scaled, cut };
  }
  const scaled = softmax(Float64Array.from(logits, (z) => z / s.temperature));
  if (s.topK > 0) order.slice(s.topK).forEach((i) => (cut[i] = "k"));
  if (s.topP < 1) {
    // The smallest set of top words whose chances add up to at least p.
    const p = renormalize(scaled, cut);
    let before = 0;
    for (const i of order) {
      if (cut[i]) continue;
      if (before >= s.topP) cut[i] = "p";
      before += p[i]!;
    }
  }
  if (s.minP > 0) {
    // Keep a word only if its chance is at least minP times the top word's. Cutting others does not change the ratio.
    const floor = scaled[order[0]!]! * s.minP;
    for (const i of order) if (!cut[i] && scaled[i]! < floor) cut[i] = "min";
  }
  return { scaled, final: renormalize(scaled, cut), cut };
}

/**
 * The repetition penalty of Keskar and colleagues (2019) as Hugging Face applies it: every word already in the text has
 * its logit pushed down by a factor theta, divided if it is positive and multiplied if it is negative.
 */
export function penalize(logits: Float64Array, used: Iterable<number>, theta: number): Float64Array {
  const out = Float64Array.from(logits);
  if (theta === 1) return out;
  for (const i of new Set(used)) out[i] = out[i]! < 0 ? out[i]! * theta : out[i]! / theta;
  return out;
}

/** Draws one word. With temperature 0, or with every other word cut, it is always the top word. */
export const draw = (shaped: Shaped, rand: () => number) => sampleIndex(Array.from(shaped.final), rand);

/** The index of the largest logit. Ties go to the earlier word. */
export function argmax(z: ArrayLike<number>): number {
  let best = 0;
  for (let i = 1; i < z.length; i++) if (z[i]! > z[best]!) best = i;
  return best;
}
