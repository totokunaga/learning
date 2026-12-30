import { range, relu, type Mat } from "../../../lib/math";

export const SIZE = 12;
export const K = 3;
/** The filter fits in this many places along each side. */
export const OUT = SIZE - K + 1;

export type FilterId = "upright" | "flat" | "diagonal" | "blur";
export const FILTERS: Readonly<Record<FilterId, Mat>> = {
  upright: [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]],
  flat: [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]],
  diagonal: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]],
  blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
};

const draw = (rows: readonly string[]): number[][] => range(SIZE).map((r) => range(SIZE).map((c) => (rows[r]?.[c] === "#" ? 1 : 0)));
export type PictureId = "seven" | "cross" | "blank";
export const PICTURES: Readonly<Record<PictureId, Mat>> = {
  seven: draw(["", "", "..#######", "........#", ".......#", "......#", ".....#", "....#", "....#", "....#", "....#", ""]),
  cross: draw(["", "", ".....#", ".....#", ".....#", ".#########", ".....#", ".....#", ".....#", ".....#", "", ""]),
  blank: draw([]),
};

/** The dot product of the filter with the 3 × 3 patch whose top left corner is (r, c). */
export const patchSum = (image: Mat, filter: Mat, r: number, c: number) => filter.reduce((s, row, i) => s + row.reduce((t, w, j) => t + w * image[r + i]![c + j]!, 0), 0);

/** The filter at every position, then ReLU, so only matches stay. */
export const convolve = (image: Mat, filter: Mat): number[][] => range(OUT).map((r) => range(OUT).map((c) => relu(patchSum(image, filter, r, c))));

/** Keeps the largest number of each 2 × 2 block. */
export const maxPool = (m: Mat): number[][] => range(m.length / 2).map((r) => range(m[0]!.length / 2).map((c) => Math.max(m[2 * r]![2 * c]!, m[2 * r]![2 * c + 1]!, m[2 * r + 1]![2 * c]!, m[2 * r + 1]![2 * c + 1]!)));

/** Moves the picture one pixel to the right. What leaves on the right comes back on the left. */
export const shift = (image: Mat): number[][] => image.map((row) => [row.at(-1)!, ...row.slice(0, -1)]);
/** The largest sum that this filter can reach on a picture of 0s and 1s. */
export const best = (filter: Mat) => filter.flat().reduce((s, w) => s + relu(w), 0);

export const WEIGHTS = { filter: K * K, mlp: SIZE * SIZE * OUT * OUT } as const;
