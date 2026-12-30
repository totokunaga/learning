import { relu, sigmoid } from "../../../lib/math";

export type CurveId = "sigmoid" | "tanh" | "relu" | "gelu" | "silu";
type Curve = { readonly f: (z: number) => number; readonly slope: (z: number) => number };

/** The share of the bell curve below `z`. The sum is accurate to about 1e-7. */
function bellShare(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = bell(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
}
const bell = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

export const CURVES: Readonly<Record<CurveId, Curve>> = {
  sigmoid: { f: sigmoid, slope: (z) => sigmoid(z) * (1 - sigmoid(z)) },
  tanh: { f: Math.tanh, slope: (z) => 1 - Math.tanh(z) ** 2 },
  relu: { f: relu, slope: (z) => (z > 0 ? 1 : 0) },
  gelu: { f: (z) => z * bellShare(z), slope: (z) => bellShare(z) + z * bell(z) },
  silu: { f: (z) => z * sigmoid(z), slope: (z) => sigmoid(z) + z * sigmoid(z) * (1 - sigmoid(z)) },
};

/** Below this slope, almost no gradient gets through. */
const FLAT = 0.05;
export const isFlat = (id: CurveId, z: number) => Math.abs(CURVES[id].slope(z)) < FLAT;
/**
 * Flat here and all the way out to `edge` on the same side, so the curve has leveled off: the neuron is saturated.
 * GELU and Swish are also flat for a moment at the bottom of their dip below 0, where they have not leveled off.
 */
export const saturates = (id: CurveId, z: number, edge = 6) =>
  isFlat(id, z) && Array.from({ length: 49 }, (_, i) => z + ((Math.sign(z) * edge - z) * i) / 48).every((v) => isFlat(id, v));
