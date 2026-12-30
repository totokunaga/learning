import { dot, range } from "../../../lib/math";
import type { Point } from "../../../components/viz";

/** One label per point. `true` is orange. */
export type Labeling = readonly boolean[];
export const labelings = (n: number): Labeling[] => range(2 ** n).map((code) => range(n).map((i) => (code >> i) % 2 === 1));

/** Points on one side satisfy `normal · p > offset`. */
export type Border = { normal: Point; offset: number; margin: number };

/**
 * The straight border that separates the two colors with the widest gap, or null when none does. Whether one direction
 * works can change only where it is at a right angle to a pair of points, so one direction from each stretch between
 * those angles decides it. The extra evenly spaced ones only make the drawn line look better.
 */
export function separate(points: readonly Point[], labels: Labeling): Border | null {
  const critical = points
    .flatMap((a, i) => points.slice(i + 1).map((b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 + Math.PI) % Math.PI))
    .sort((a, b) => a - b);
  const between = critical.map((a, i) => (a + (critical[i + 1] ?? critical[0]! + Math.PI)) / 2);
  let best: Border | null = null;
  for (const angle of [...between, ...range(90).map((i) => (i * Math.PI) / 90)])
    for (const turn of [0, Math.PI]) {
      const normal: Point = [Math.cos(angle + turn), Math.sin(angle + turn)];
      const on = points.filter((_, i) => labels[i]).map((p) => dot(p, normal));
      const off = points.filter((_, i) => !labels[i]).map((p) => dot(p, normal));
      /** When all points share a color, any line beside them will do. */
      const low = on.length ? Math.min(...on) : Math.max(...off) + 2;
      const high = off.length ? Math.max(...off) : Math.min(...on) - 2;
      const margin = low - high;
      if (margin > 1e-9 && (!best || margin > best.margin)) best = { normal, offset: (low + high) / 2, margin };
    }
  return best;
}

/** Where the border crosses the square from (0, 0) to (size, size), as two points. */
export function drawn(b: Border, size: number): readonly [Point, Point] | null {
  const [a, c] = b.normal;
  const ends: Point[] = [];
  for (const v of [0, size]) {
    if (Math.abs(c) > 1e-9) ends.push([v, (b.offset - a * v) / c]);
    if (Math.abs(a) > 1e-9) ends.push([(b.offset - c * v) / a, v]);
  }
  const inside = ends.filter(([x, y]) => x >= -1e-9 && y >= -1e-9 && x <= size + 1e-9 && y <= size + 1e-9);
  const far = inside.find((p) => Math.hypot(p[0] - inside[0]![0], p[1] - inside[0]![1]) > 1e-6);
  return far ? [inside[0]!, far] : null;
}
