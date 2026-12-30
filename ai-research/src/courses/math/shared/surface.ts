import { clamp, range } from "../../../lib/math";
import type { Point } from "../../../components/viz";
import type { Grid } from "./contour";

export type View = {
  /** How far the ground is turned, and how far the camera looks down, in radians. */
  turn: number;
  tilt: number;
  /** How tall the highest point is drawn, as a share of the ground's width. */
  tall: number;
};

export type Patch = { points: readonly Point[]; /** From 0 at the lowest place to 1 at the highest. */ level: number };

/** Draws a height grid as seen from above and one side. The ground is a square from -1 to 1. */
export function surface(grid: Grid, view: View) {
  const all = grid.z.flat();
  const [low, high] = [Math.min(...all), Math.max(...all)];
  const share = (z: number) => clamp((z - low) / (high - low), 0, 1);
  const [x0, x1, y0, y1] = [grid.xs[0]!, grid.xs.at(-1)!, grid.ys[0]!, grid.ys.at(-1)!];
  const [cos, sin] = [Math.cos(view.turn), Math.sin(view.turn)];
  /** Map place and height to screen units. The third number is the distance from the camera. */
  const project = (x: number, y: number, z: number, lift = 0): readonly [number, number, number] => {
    const [u, v] = [(2 * (x - x0)) / (x1 - x0) - 1, (2 * (y - y0)) / (y1 - y0) - 1];
    const [a, b] = [u * cos - v * sin, u * sin + v * cos];
    return [a, -b * Math.sin(view.tilt) - (share(z) * 2 * view.tall + lift) * Math.cos(view.tilt), b];
  };
  const patches = range(grid.ys.length - 1)
    .flatMap((r) =>
      range(grid.xs.length - 1).map((c) => {
        const corner = (i: number, j: number) => project(grid.xs[j]!, grid.ys[i]!, grid.z[i]![j]!);
        const ps = [corner(r, c), corner(r, c + 1), corner(r + 1, c + 1), corner(r + 1, c)];
        const zs = [grid.z[r]![c]!, grid.z[r]![c + 1]!, grid.z[r + 1]![c + 1]!, grid.z[r + 1]![c]!];
        return { points: ps.map(([a, b]) => [a, b] as const), level: share(zs.reduce((s, z) => s + z, 0) / 4), far: ps.reduce((s, p) => s + p[2], 0) };
      }),
    )
    .sort((a, b) => b.far - a.far)
    .map(({ points, level }): Patch => ({ points, level }));
  return { patches, project };
}
