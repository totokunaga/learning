import { dot, norm } from "../../../lib/math";

export type V2 = readonly [number, number];
/** Rows first: `[[a, b], [c, d]]` sends (x, y) to (ax + by, cx + dy). */
export type M2 = readonly [V2, V2];

export const apply = (m: M2, v: V2): V2 => [dot(m[0], v), dot(m[1], v)];

/** The angle between two vectors in degrees, or null when one has no length. */
export function angle(a: V2, b: V2): number | null {
  const len = norm(a) * norm(b);
  return len === 0 ? null : (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len))) * 180) / Math.PI;
}

export type Agreement = "same" | "right-angle" | "opposite";
export const agreement = (a: V2, b: V2): Agreement => {
  const d = dot(a, b);
  return Math.abs(d) < 0.05 ? "right-angle" : d > 0 ? "same" : "opposite";
};

/** How many directions survive: 2 keeps the plane, 1 flattens it to a line, 0 crushes it to a point. */
export function rank(m: M2): 0 | 1 | 2 {
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (Math.abs(det) > 1e-9) return 2;
  return m.flat().some((v) => Math.abs(v) > 1e-9) ? 1 : 0;
}

export type PresetId = "stay" | "stretch" | "rotate" | "shear" | "flatten";
export const PRESETS: Readonly<Record<PresetId, M2>> = {
  stay: [[1, 0], [0, 1]],
  stretch: [[2, 0], [0, 0.5]],
  rotate: [[0, -1], [1, 0]],
  shear: [[1, 1], [0, 1]],
  flatten: [[1, 0.5], [0.5, 0.25]],
};
