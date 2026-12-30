import { matmul, range, type Mat } from "../../../lib/math";

/** A small layer, Y = X·W, with whole numbers so that a student can check the products by hand. */
export const X: Mat = [
  [1, 2, 0, -1],
  [3, -1, 2, 1],
];
export const W: Mat = [
  [1, 0, 2, -1],
  [0, 1, 1, 2],
  [2, -1, 0, 1],
  [1, 1, -2, 0],
];

export type Split = "columns" | "rows";

export type Piece = {
  gpu: number;
  /** The part of X this GPU multiplies: all of it for a column split, some of its columns for a row split. */
  x: Mat;
  /** The part of W this GPU stores. */
  w: Mat;
  /** What this GPU computes: some columns of Y, or a full-size partial sum. */
  y: Mat;
  /** Which columns of W (column split) or rows of W (row split) the GPU holds. */
  owns: readonly number[];
};

const cols = (m: Mat, keep: readonly number[]) => m.map((r) => keep.map((c) => r[c]!));
const rowsOf = (m: Mat, keep: readonly number[]) => keep.map((r) => m[r]!);

/**
 * Splits W across `gpus` GPUs. By columns, each GPU computes some columns of Y, and an all-gather puts them side by
 * side. By rows, each GPU multiplies some columns of X by the matching rows of W, and an all-reduce adds the partial
 * sums. Megatron-LM (2019) uses the column split for the first matrix of a transformer's MLP and the row split for
 * the second.
 */
export function split(x: Mat, w: Mat, gpus: number, how: Split): { pieces: Piece[]; combined: number[][] } {
  const n = how === "columns" ? w[0]!.length : w.length;
  const size = n / gpus;
  const pieces = range(gpus).map((gpu) => {
    const owns = range(size).map((i) => gpu * size + i);
    const px = how === "columns" ? x : cols(x, owns);
    const pw = how === "columns" ? cols(w, owns) : rowsOf(w, owns);
    return { gpu, x: px, w: pw, y: matmul(px, pw), owns };
  });
  const combined =
    how === "columns"
      ? x.map((_, r) => pieces.flatMap((p) => p.y[r]!))
      : x.map((_, r) => w[0]!.map((_, c) => pieces.reduce((s, p) => s + p.y[r]![c]!, 0)));
  return { pieces, combined };
}

