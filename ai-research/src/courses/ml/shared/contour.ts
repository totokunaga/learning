import type { Point } from "../../../components/viz";

export type Segment = readonly [Point, Point];

/** Where `f` crosses `level`, as short line segments (marching squares on a grid with straight edges). */
export function contour(f: (x: number, y: number) => number, xs: readonly number[], ys: readonly number[], level: number): Segment[] {
  const v = xs.map((x) => ys.map((y) => f(x, y) - level));
  const out: Segment[] = [];
  for (let i = 0; i + 1 < xs.length; i++)
    for (let j = 0; j + 1 < ys.length; j++) {
      const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const;
      const cuts: Point[] = [];
      corners.forEach(([a, b], k) => {
        const [c, d] = corners[(k + 1) % 4]!;
        const [p, q] = [v[a]![b]!, v[c]![d]!];
        if (p < 0 === q < 0) return;
        const t = p / (p - q);
        cuts.push([xs[a]! + t * (xs[c]! - xs[a]!), ys[b]! + t * (ys[d]! - ys[b]!)]);
      });
      for (let k = 0; k + 1 < cuts.length; k += 2) out.push([cuts[k]!, cuts[k + 1]!]);
    }
  return out;
}
