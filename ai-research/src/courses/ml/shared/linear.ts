import { dot, range, transpose, type Mat } from "../../../lib/math";

/** Solves `a · x = b` for a square matrix, by Gaussian elimination with row swaps. */
export function solve(a: Mat, b: readonly number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    const pivot = range(n - c).map((i) => i + c).reduce((best, r) => (Math.abs(m[r]![c]!) > Math.abs(m[best]![c]!) ? r : best));
    [m[c], m[pivot]] = [m[pivot]!, m[c]!];
    for (let r = c + 1; r < n; r++) {
      const by = m[r]![c]! / m[c]![c]!;
      for (let k = c; k <= n; k++) m[r]![k]! -= by * m[c]![k]!;
    }
  }
  const x = Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) x[r] = (m[r]![n]! - dot(m[r]!.slice(r + 1, n), x.slice(r + 1))) / m[r]![r]!;
  return x;
}

/**
 * The weights that make `rows · w` closest to `y`, with a penalty of `ridge` times their squared size. With more weights
 * than rows, a tiny ridge picks the smallest weights that hit every `y`.
 */
export function leastSquares(rows: Mat, y: readonly number[], ridge = 1e-9): number[] {
  const cols = transpose(rows);
  const wide = cols.length > rows.length;
  const sides = wide ? rows : cols;
  const gram = sides.map((a, i) => sides.map((b, j) => dot(a, b) + (i === j ? ridge : 0)));
  if (wide) {
    const k = solve(gram, y);
    return cols.map((c) => dot(c, k));
  }
  return solve(gram, cols.map((c) => dot(c, y)));
}
