import { linspace, range } from "../../../lib/math";
import type { Point } from "../../../components/viz";

/** A height for every place on a map. */
export type Field = (x: number, y: number) => number;
export type Span = readonly [number, number];

/** Heights read off at evenly spaced places. `z[r][c]` belongs to `ys[r]` and `xs[c]`. */
export type Grid = { xs: readonly number[]; ys: readonly number[]; z: readonly (readonly number[])[] };

export function sampleGrid(f: Field, x: Span, y: Span, n = 40): Grid {
  const [xs, ys] = [linspace(x[0], x[1], n + 1), linspace(y[0], y[1], n + 1)];
  return { xs, ys, z: ys.map((v) => xs.map((u) => f(u, v))) };
}

type Corner = readonly [x: number, y: number, z: number];

/** Cuts one grid square at `level`: the part at or above it, and the line pieces where the height equals it. */
function cut(corners: readonly Corner[], level: number) {
  const area: Point[] = [];
  const line: (readonly [Point, Point])[] = [];
  let left: Point | null = null;
  let firstEntry: Point | null = null;
  corners.forEach(([x1, y1, z1], i) => {
    const [x2, y2, z2] = corners[(i + 1) % corners.length]!;
    const [inside, next] = [z1 >= level, z2 >= level];
    if (inside) area.push([x1, y1]);
    if (inside === next) return;
    const t = (level - z1) / (z2 - z1);
    const p: Point = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    area.push(p);
    if (inside) left = p;
    else if (left) {
      line.push([left, p]);
      left = null;
    } else firstEntry = p;
  });
  if (left && firstEntry) line.push([left, firstEntry]);
  return { area, line };
}

/** The region at or above `level` as polygons, and its border as short lines (marching squares). */
export function contour({ xs, ys, z }: Grid, level: number) {
  const areas: Point[][] = [];
  const lines: (readonly [Point, Point])[] = [];
  for (const r of range(ys.length - 1)) {
    let runFrom: number | null = null;
    /** Joins neighboring squares that are fully inside, so the drawing stays small. */
    const endRun = (c: number) => {
      if (runFrom === null) return;
      areas.push([[xs[runFrom]!, ys[r]!], [xs[c]!, ys[r]!], [xs[c]!, ys[r + 1]!], [xs[runFrom]!, ys[r + 1]!]]);
      runFrom = null;
    };
    for (const c of range(xs.length - 1)) {
      const corners: Corner[] = [
        [xs[c]!, ys[r]!, z[r]![c]!],
        [xs[c + 1]!, ys[r]!, z[r]![c + 1]!],
        [xs[c + 1]!, ys[r + 1]!, z[r + 1]![c + 1]!],
        [xs[c]!, ys[r + 1]!, z[r + 1]![c]!],
      ];
      if (corners.every((k) => k[2] >= level)) {
        runFrom ??= c;
        continue;
      }
      endRun(c);
      const { area, line } = cut(corners, level);
      if (area.length) areas.push(area);
      lines.push(...line);
    }
    endRun(xs.length - 1);
  }
  return { areas, lines };
}
