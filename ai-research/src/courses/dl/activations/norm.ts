import { mean, transpose, variance, type Mat } from "../../../lib/math";

export type NormKind = "batch" | "layer" | "rms";

/** Four examples (rows) through one layer of five neurons (columns). Made-up numbers. */
export const RAW: Mat = [
  [1.2, -0.4, 0.8, 2.1, -1.0],
  [0.3, 0.9, -1.1, 1.5, 0.2],
  [-0.7, 1.6, 0.4, 2.6, -0.5],
  [2.0, 0.1, -0.3, 1.8, 0.6],
];
/** The example that the page makes ten times larger. */
export const ODD = 2;
export const withOdd = (raw: Mat): Mat => raw.map((row, r) => (r === ODD ? row.map((v) => v * 10) : row));

export type Group = { readonly middle: number; readonly size: number };
const measure = (v: readonly number[], kind: NormKind): Group => (kind === "rms" ? { middle: 0, size: Math.sqrt(mean(v.map((x) => x * x))) } : { middle: mean(v), size: Math.sqrt(variance(v)) });

/** The numbers that cell (r, c) is compared with: its column in batch norm, its row in the other two. */
export const groupOf = (m: Mat, kind: NormKind, r: number, c: number): readonly number[] => (kind === "batch" ? m.map((row) => row[c]!) : m[r]!);
export const statsOf = (m: Mat, kind: NormKind, r: number, c: number) => measure(groupOf(m, kind, r, c), kind);

export function normalize(m: Mat, kind: NormKind): number[][] {
  const rows = (kind === "batch" ? transpose(m) : m).map((v) => {
    const { middle, size } = measure(v, kind);
    return v.map((x) => (x - middle) / size);
  });
  return kind === "batch" ? transpose(rows) : rows;
}
