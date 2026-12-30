/**
 * Integer quantization of a list of weights. A weight w is stored as an integer q and read back as s·(q − z), with a
 * scale s and a zero point z (Jacob et al., 2018). Symmetric quantization fixes z = 0.
 */

export type Scheme = "symmetric" | "asymmetric";

export type Quantized = {
  codes: number[];
  values: number[];
  /** One scale and zero point per group. */
  scales: number[];
  zeros: number[];
  group: number;
};

function quantizeGroup(w: readonly number[], bits: number, scheme: Scheme) {
  if (scheme === "symmetric") {
    const top = 2 ** (bits - 1) - 1;
    const s = Math.max(...w.map(Math.abs)) / top || 1;
    const codes = w.map((x) => Math.max(-top, Math.min(top, Math.round(x / s))));
    return { codes, values: codes.map((q) => q * s), scale: s, zero: 0 };
  }
  const top = 2 ** bits - 1;
  const lo = Math.min(...w, 0);
  const hi = Math.max(...w, 0);
  const s = (hi - lo) / top || 1;
  const z = Math.round(-lo / s) || 0;
  const codes = w.map((x) => Math.max(0, Math.min(top, Math.round(x / s) + z)));
  return { codes, values: codes.map((q) => (q - z) * s), scale: s, zero: z };
}

/** Quantizes `w` in groups of `group` consecutive weights, each with its own scale. */
export function quantize(w: readonly number[], bits: number, scheme: Scheme, group = w.length): Quantized {
  const out: Quantized = { codes: [], values: [], scales: [], zeros: [], group };
  for (let i = 0; i < w.length; i += group) {
    const g = quantizeGroup(w.slice(i, i + group), bits, scheme);
    out.codes.push(...g.codes);
    out.values.push(...g.values);
    out.scales.push(g.scale);
    out.zeros.push(g.zero);
  }
  return out;
}

/**
 * Keeps the weights larger than `threshold` exactly, as LLM.int8() keeps outlier features in 16 bits, and quantizes
 * the rest with one symmetric scale.
 */
export function quantizeKeepingOutliers(w: readonly number[], bits: number, threshold: number) {
  const outliers = w.map((x, i) => (Math.abs(x) > threshold ? i : -1)).filter((i) => i >= 0);
  const rest = w.map((x) => (Math.abs(x) > threshold ? 0 : x));
  const q = quantize(rest, bits, "symmetric");
  const values = q.values.map((v, i) => (outliers.includes(i) ? w[i]! : v));
  return { ...q, values, outliers };
}

export type Errors = { meanAbs: number; maxAbs: number; zeroed: number };

/** How far the read-back values are from the originals, and how many nonzero weights became exactly 0. */
export function errors(w: readonly number[], values: readonly number[]): Errors {
  const diffs = w.map((x, i) => Math.abs(x - values[i]!));
  return {
    meanAbs: diffs.reduce((a, b) => a + b, 0) / w.length,
    maxAbs: Math.max(...diffs),
    zeroed: w.filter((x, i) => x !== 0 && values[i] === 0).length,
  };
}

/** The middle of the sorted sizes |w|. */
export const medianSize = (w: readonly number[]) => {
  const sorted = w.map(Math.abs).sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]!;
};

/** The demo calls a weight an outlier when it is more than 10 times the median size. */
export const outlierThreshold = (w: readonly number[]) => 10 * medianSize(w);

export const std = (w: readonly number[]) => {
  const m = w.reduce((a, b) => a + b, 0) / w.length;
  return Math.sqrt(w.reduce((a, b) => a + (b - m) ** 2, 0) / w.length);
};

/** Bits per weight, counting a 16-bit scale per group, and a zero point of `bits` bits for asymmetric groups. */
export const bitsPerWeight = (bits: number, group: number, scheme: Scheme) => bits + (16 + (scheme === "asymmetric" ? bits : 0)) / group;
