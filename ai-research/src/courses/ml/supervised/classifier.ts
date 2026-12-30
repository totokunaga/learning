import type { Point } from "../../../components/viz";
import { dot, gaussian, mean, range, rng, sigmoid } from "../../../lib/math";

/** 0 is Iris versicolor and 1 is Iris virginica. */
export type Label = 0 | 1;
export type Flower = { at: Point; label: Label };

/** Petal length and petal width in cm, from Fisher's iris table (UCI Machine Learning Repository). */
const VERSICOLOR: readonly Point[] = [[4.7,1.4],[4.5,1.5],[4.9,1.5],[4,1.3],[4.6,1.5],[4.5,1.3],[4.7,1.6],[3.3,1],[4.6,1.3],[3.9,1.4],[3.5,1],[4.2,1.5],[4,1],[4.7,1.4],[3.6,1.3],[4.4,1.4],[4.5,1.5],[4.1,1],[4.5,1.5],[3.9,1.1],[4.8,1.8],[4,1.3],[4.9,1.5],[4.7,1.2],[4.3,1.3],[4.4,1.4],[4.8,1.4],[5,1.7],[4.5,1.5],[3.5,1],[3.8,1.1],[3.7,1],[3.9,1.2],[5.1,1.6],[4.5,1.5],[4.5,1.6],[4.7,1.5],[4.4,1.3],[4.1,1.3],[4,1.3],[4.4,1.2],[4.6,1.4],[4,1.2],[3.3,1],[4.2,1.3],[4.2,1.2],[4.2,1.3],[4.3,1.3],[3,1.1],[4.1,1.3]];
const VIRGINICA: readonly Point[] = [[6,2.5],[5.1,1.9],[5.9,2.1],[5.6,1.8],[5.8,2.2],[6.6,2.1],[4.5,1.7],[6.3,1.8],[5.8,1.8],[6.1,2.5],[5.1,2],[5.3,1.9],[5.5,2.1],[5,2],[5.1,2.4],[5.3,2.3],[5.5,1.8],[6.7,2.2],[6.9,2.3],[5,1.5],[5.7,2.3],[4.9,2],[6.7,2],[4.9,1.8],[5.7,2.1],[6,1.8],[4.8,1.8],[4.9,1.8],[5.6,2.1],[5.8,1.6],[6.1,1.9],[6.4,2],[5.6,2.2],[5.1,1.5],[5.6,1.4],[6.1,2.3],[5.6,2.4],[5.5,1.8],[4.8,1.8],[5.4,2.1],[5.6,2.4],[5.1,2.3],[5.1,1.9],[5.9,2.3],[5.7,2.5],[5.2,2.3],[5,1.9],[5.2,2],[5.4,2.3],[5.1,1.8]];

export const DOMAIN = { x: [2.6, 7.2], y: [0.4, 3] } as const;
const CENTER: Point = [4.9, 1.7];
const SPREAD: Point = [0.8, 0.45];

/** Made up: one kind in the middle, the other all around it. No straight line can separate them. */
function island(): Flower[] {
  const rand = rng(4);
  return range(64).map((i) => {
    const label: Label = i % 2 === 0 ? 0 : 1;
    const angle = 2 * Math.PI * rand();
    const r = label === 0 ? 0.75 * Math.sqrt(rand()) : 1.75 + 0.18 * gaussian(rand);
    return { label, at: [CENTER[0] + SPREAD[0] * r * Math.cos(angle), CENTER[1] + SPREAD[1] * r * Math.sin(angle)] };
  });
}

export type DatasetId = "iris" | "island" | "empty";
export const DATASETS: Readonly<Record<DatasetId, readonly Flower[]>> = {
  iris: [...VERSICOLOR.map((at) => ({ at, label: 0 as const })), ...VIRGINICA.map((at) => ({ at, label: 1 as const }))],
  island: island(),
  empty: [],
};

export type FeatureSet = "plain" | "squares";
/** Both inputs are first shifted and scaled to a similar size, so one learning rate suits both. */
function features([x, y]: Point, set: FeatureSet): number[] {
  const [u, v] = [(x - CENTER[0]) / SPREAD[0], (y - CENTER[1]) / SPREAD[1]];
  return set === "plain" ? [u, v] : [u, v, u * u, v * v, u * v];
}

export type Classifier = { set: FeatureSet; w: readonly number[]; b: number };
/** The probability that this flower is label 1. */
export const probability = (m: Classifier, at: Point) => sigmoid(dot(m.w, features(at, m.set)) + m.b);

export type Fit = { step: number; model: Classifier; loss: number; right: number };

const RATE = 0.3;
const SHOWN = new Set([0, 1, 2, 3, 4, 6, 8, ...Array.from({ length: 40 }, (_, i) => Math.round(10 * 1.155 ** i))]);
const LAST = Math.max(...SHOWN);

/** Logistic regression by plain gradient descent on the cross-entropy, starting from all zeros. */
export function train(data: readonly Flower[], set: FeatureSet): Fit[] {
  const rows = data.map((d) => ({ f: features(d.at, set), y: d.label }));
  let w: number[] = Array(set === "plain" ? 2 : 5).fill(0);
  let b = 0;
  const out: Fit[] = [];
  for (let step = 0; step <= LAST; step++) {
    const p = rows.map((r) => sigmoid(dot(w, r.f) + b));
    if (SHOWN.has(step))
      out.push({
        step,
        model: { set, w, b },
        loss: mean(rows.map((r, i) => -Math.log(Math.max(1e-12, r.y === 1 ? p[i]! : 1 - p[i]!)))),
        right: rows.filter((r, i) => p[i]! > 0.5 === (r.y === 1)).length,
      });
    const errors = rows.map((r, i) => p[i]! - r.y);
    w = w.map((wk, k) => wk - RATE * mean(errors.map((e, i) => e * rows[i]!.f[k]!)));
    b -= RATE * mean(errors);
  }
  return out;
}
