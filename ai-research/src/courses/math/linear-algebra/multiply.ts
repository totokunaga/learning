import { transpose, type Mat } from "../../../lib/math";

/** Each student's scores (rows) times each exam's weights (columns). */
export const SCORES: Mat = [[4, 2], [1, 5], [3, 3]];
export const WEIGHTS: Mat = [[2, 0], [1, 3]];

export type Frame = {
  /** The cell being filled. */
  r: number;
  c: number;
  /** The pairs multiplied for that cell. */
  pairs: readonly (readonly [number, number])[];
  value: number;
  /** The result so far. `null` is not filled yet. */
  result: readonly (readonly (number | null)[])[];
};

/** One frame per cell of the result, left to right and top to bottom. */
export function multiplyFrames(a: Mat, b: Mat): Frame[] {
  const cols = transpose(b);
  const result: (number | null)[][] = a.map(() => cols.map(() => null));
  return a.flatMap((row, r) =>
    cols.map((col, c) => {
      const pairs = row.map((x, i) => [x, col[i]!] as const);
      const value = pairs.reduce((s, [x, y]) => s + x * y, 0);
      result[r]![c] = value;
      return { r, c, pairs, value, result: result.map((x) => [...x]) };
    }),
  );
}
