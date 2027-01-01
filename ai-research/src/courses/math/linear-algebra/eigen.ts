import { apply, type M2, type V2 } from "./plane";

/** The arrow of length 1 at `deg` degrees, counted counterclockwise from the right. */
export const unit = (deg: number): V2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

/** An angle folded into [0, 180), because an arrow and its opposite lie on the same line. */
export const lineOf = (deg: number) => ((deg % 180) + 180) % 180;

/** A direction the matrix only stretches, and by how much. A negative value flips the arrow. */
export type Eigen = { deg: number; value: number };

/**
 * The directions a 2 × 2 matrix does not turn, in [0, 180), with their eigenvalues.
 * Empty when it turns every arrow, and "every" when it stretches every arrow by the same amount.
 */
export function eigen(m: M2): readonly Eigen[] | "every" {
  const [[a, b], [c, d]] = m;
  const half = (a + d) / 2;
  const disc = half ** 2 - (a * d - b * c);
  if (disc < -1e-12) return [];
  const root = Math.sqrt(Math.max(0, disc));
  const values = root < 1e-12 ? [half] : [half + root, half - root];
  if (Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12 && root < 1e-12) return "every";
  return values.map((value) => {
    /** A row of (M - value·I) is at a right angle to the eigenvector, so turn that row a quarter turn. */
    const [x, y] = Math.abs(b) > 1e-12 || Math.abs(a - value) > 1e-12 ? [b, value - a] : [value - d, c];
    const [u, v] = Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12 ? [1, 0] : [x, y];
    return { deg: Math.round(lineOf((Math.atan2(v, u) * 180) / Math.PI) * 1e6) / 1e6, value };
  });
}

type Look = {
  v: V2;
  mv: V2;
  /** How far Mv is turned from v, from 0 to 180 degrees. Null when Mv has no length. */
  turn: number | null;
  /** When v and Mv lie on one line, Mv is `value` times v. */
  value: number | null;
};

/** Sends the arrow at `deg` through the matrix and says whether the two arrows line up. */
export function look(m: M2, deg: number): Look {
  const v = unit(deg);
  const mv = apply(m, v);
  const len = Math.hypot(...mv);
  if (len < 1e-9) return { v, mv, turn: null, value: 0 };
  const cos = Math.max(-1, Math.min(1, (v[0] * mv[0] + v[1] * mv[1]) / len));
  const turn = (Math.acos(cos) * 180) / Math.PI;
  /** The stage turns v in whole degrees, and every shape there lines up at a whole degree, so the test can be strict. */
  const lined = turn < 1e-3 || turn > 180 - 1e-3;
  return { v, mv, turn, value: lined ? Math.sign(cos) * len : null };
}

/** The two singular values, largest first: the longest and shortest half-axes of the oval that the circle of arrows becomes. */
export function singularValues(m: M2): readonly [number, number] {
  const [[a, b], [c, d]] = m;
  /** The eigenvalues of MᵀM are the squares of the singular values. */
  const [p, q, r] = [a * a + c * c, b * b + d * d, a * b + c * d];
  const mid = (p + q) / 2;
  const root = Math.sqrt(((p - q) / 2) ** 2 + r * r);
  return [Math.sqrt(mid + root), Math.sqrt(Math.max(0, mid - root))];
}

export type ShapeId = "stretch" | "symmetric" | "shear" | "rotate";
export const SHAPES: Readonly<Record<ShapeId, M2>> = {
  stretch: [[2, 0], [0, 0.5]],
  /** Equal to its own transpose, so its eigenvectors meet at a right angle. */
  symmetric: [[1, 2], [2, 1]],
  shear: [[1, 1], [0, 1]],
  rotate: [[0, -1], [1, 0]],
};
