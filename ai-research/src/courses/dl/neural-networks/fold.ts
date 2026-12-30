import type { V2 } from "./neuron";

/** Two hidden neurons picked by hand. Each one likes one input and dislikes the other. */
export const HIDDEN = [[1.2, -0.8], [-0.8, 1.2]] as const;

export type Space = "input" | "weights" | "relu";

/** Where a point of the input plane lands after each part of the layer. */
export function place(space: Space, [x, y]: V2): V2 {
  if (space === "input") return [x, y];
  const z = HIDDEN.map(([a, b]) => a * x + b * y) as unknown as V2;
  return space === "weights" ? z : [Math.max(0, z[0]), Math.max(0, z[1])];
}

/** Which side of the line through `a` and `b` the point is on. */
export const side = (a: V2, b: V2, p: V2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/** How many points the line puts on their class's side, whichever side that is. `flip` says class 1 is on the negative side. */
export function split(a: V2, b: V2, points: readonly V2[], labels: readonly (0 | 1)[]): { right: number; flip: boolean } {
  const straight = points.filter((p, i) => (labels[i] ? side(a, b, p) > 1e-9 : side(a, b, p) < -1e-9)).length;
  const flipped = points.filter((p, i) => (labels[i] ? side(a, b, p) < -1e-9 : side(a, b, p) > 1e-9)).length;
  return straight >= flipped ? { right: straight, flip: false } : { right: flipped, flip: true };
}
