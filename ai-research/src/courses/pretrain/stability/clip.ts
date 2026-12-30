import { clamp, norm } from "../../../lib/math";

/** A gradient with two numbers, so it can be drawn as an arrow. A real one has one number per weight. */
export type V2 = readonly [number, number];

export const lengthOf = (v: V2) => norm(v);

/** Clipping by norm: shrink the whole vector to length `max` when it is longer. The direction stays. */
export function byNorm(v: V2, max: number): V2 {
  const n = lengthOf(v);
  return n <= max ? v : [(v[0] * max) / n, (v[1] * max) / n];
}

/** Clipping by value: cap each number at `max` on either side, one at a time. The direction can turn. */
export const byValue = (v: V2, max: number): V2 => [clamp(v[0], -max, max), clamp(v[1], -max, max)];

/** The angle between two arrows in degrees, or 0 when either has no length. */
export function turn(a: V2, b: V2): number {
  const n = lengthOf(a) * lengthOf(b);
  if (n === 0) return 0;
  return (Math.acos(clamp((a[0] * b[0] + a[1] * b[1]) / n, -1, 1)) * 180) / Math.PI;
}

/**
 * What clipping each number did to the arrow, judged at the whole degrees the stage shows: nothing, a turn, or a
 * shorter arrow that kept its direction.
 */
export type ValueEffect = "none" | "turned" | "kept";
export function valueEffect(v: V2, max: number): ValueEffect {
  const c = byValue(v, max);
  if (c[0] === v[0] && c[1] === v[1]) return "none";
  return Math.round(turn(v, c)) >= 1 ? "turned" : "kept";
}
