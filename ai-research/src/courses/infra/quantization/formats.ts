/** Number formats used for neural networks, with exact rounding for the small floating-point ones. */

export type FormatId = "fp32" | "fp16" | "bf16" | "e4m3" | "e5m2" | "int8" | "int4";

export type Format = {
  name: string;
  bits: number;
  /** Bits for the exponent and for the stored mantissa. Zero exponent bits means an integer format. */
  exp: number;
  man: number;
  /** The largest finite value. */
  max: number;
};

const ieeeMax = (exp: number, man: number) => (2 - 2 ** -man) * 2 ** (2 ** exp - 2 - (2 ** (exp - 1) - 1));

/**
 * IEEE 754 for fp32 and fp16, bfloat16 as Google defines it, and the two FP8 formats of Micikevicius et al. (2022).
 * E4M3 gives up infinity to reach 448. E5M2 keeps IEEE's rules.
 */
export const FORMATS: Readonly<Record<FormatId, Format>> = {
  fp32: { name: "FP32", bits: 32, exp: 8, man: 23, max: ieeeMax(8, 23) },
  fp16: { name: "FP16", bits: 16, exp: 5, man: 10, max: ieeeMax(5, 10) },
  bf16: { name: "BF16", bits: 16, exp: 8, man: 7, max: ieeeMax(8, 7) },
  e4m3: { name: "FP8 E4M3", bits: 8, exp: 4, man: 3, max: 448 },
  e5m2: { name: "FP8 E5M2", bits: 8, exp: 5, man: 2, max: ieeeMax(5, 2) },
  int8: { name: "INT8", bits: 8, exp: 0, man: 0, max: 127 },
  int4: { name: "INT4", bits: 4, exp: 0, man: 0, max: 7 },
};

const roundEven = (x: number) => {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
};

/** `x` rounded to the nearest value of the format, or null when it is out of range. */
export function roundTo(x: number, f: Format): number | null {
  if (f.exp === 0) {
    const r = roundEven(x);
    return Math.abs(r) > f.max ? null : r;
  }
  if (x === 0) return 0;
  const bias = 2 ** (f.exp - 1) - 1;
  const e = Math.max(Math.floor(Math.log2(Math.abs(x))), 1 - bias);
  const step = 2 ** (e - f.man);
  const r = roundEven(x / step) * step;
  return Math.abs(r) > f.max ? null : r;
}

/** The gap between 1 and the next larger value: how finely the format splits numbers near 1. */
export const gapAfterOne = (f: Format) => (f.exp === 0 ? 1 : 2 ** -f.man);
