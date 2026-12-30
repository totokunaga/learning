import { relu } from "../../../lib/math";

/** Two inputs, two hidden ReLU neurons, one output with no curve, and a squared error. There are no biases, to keep the numbers few. */
export const WEIGHT_IDS = ["x1h1", "x2h1", "x1h2", "x2h2", "h1y", "h2y"] as const;
export type WeightId = (typeof WEIGHT_IDS)[number];
export type Weights = Readonly<Record<WeightId, number>>;
export type Example = { readonly x1: number; readonly x2: number; readonly target: number };
export type Unit = "h1" | "h2" | "y" | "loss";

export const START: Weights = { x1h1: 1, x2h1: 0.5, x1h2: -0.5, x2h2: 1, h1y: 0.5, h2y: -1 };
export const EXAMPLE: Example = { x1: 1, x2: 2, target: 1 };

export type Run = {
  readonly sum: Readonly<Record<"h1" | "h2", number>>;
  readonly value: Readonly<Record<Unit, number>>;
  /** The slope of ReLU at each hidden sum: 1 when it lets the number through, 0 when it blocks. */
  readonly slope: Readonly<Record<"h1" | "h2", 0 | 1>>;
  /** The slope of the loss for each unit's value, and for each weight. */
  readonly grad: Readonly<Record<Unit | WeightId, number>>;
};

export function run(w: Weights, e: Example): Run {
  const sum = { h1: e.x1 * w.x1h1 + e.x2 * w.x2h1, h2: e.x1 * w.x1h2 + e.x2 * w.x2h2 };
  const [h1, h2] = [relu(sum.h1), relu(sum.h2)];
  const y = h1 * w.h1y + h2 * w.h2y;
  const slope = { h1: sum.h1 > 0 ? 1 : 0, h2: sum.h2 > 0 ? 1 : 0 } as const;
  const gy = 2 * (y - e.target);
  const [g1, g2] = [gy * w.h1y, gy * w.h2y];
  return {
    sum,
    slope,
    value: { h1, h2, y, loss: (y - e.target) ** 2 },
    grad: {
      loss: 1,
      y: gy,
      h1: g1,
      h2: g2,
      h1y: gy * h1,
      h2y: gy * h2,
      x1h1: g1 * slope.h1 * e.x1,
      x2h1: g1 * slope.h1 * e.x2,
      x1h2: g2 * slope.h2 * e.x1,
      x2h2: g2 * slope.h2 * e.x2,
    },
  };
}

export const lossWith = (w: Weights, e: Example, id: WeightId, value: number) => run({ ...w, [id]: value }, e).value.loss;

/** One step of gradient descent on every weight. */
export const step = (w: Weights, e: Example, rate: number): Weights => {
  const { grad } = run(w, e);
  return Object.fromEntries(WEIGHT_IDS.map((id) => [id, w[id] - rate * grad[id]])) as Weights;
};

/** What must be known before a unit can be worked out, in each direction. */
export const NEEDS: Readonly<Record<"forward" | "backward", Readonly<Record<Unit, readonly Unit[]>>>> = {
  forward: { h1: [], h2: [], y: ["h1", "h2"], loss: ["y"] },
  backward: { loss: [], y: ["loss"], h1: ["y"], h2: ["y"] },
};
export const ORDER: Readonly<Record<"forward" | "backward", readonly Unit[]>> = {
  forward: ["h1", "h2", "y", "loss"],
  backward: ["loss", "y", "h1", "h2"],
};

export type Progress = {
  readonly pass: "forward" | "backward";
  readonly done: readonly Unit[];
  /** The last thing the student tried, and what it still needs when it was too early. */
  readonly last: { readonly unit: Unit; readonly pass: "forward" | "backward"; readonly missing: readonly Unit[] } | null;
};
export const FRESH: Progress = { pass: "forward", done: [], last: null };

/** Works out `unit` if everything it needs is known. When the forward pass is complete, the backward pass starts. */
export function visit(p: Progress, unit: Unit): Progress {
  if (p.done.includes(unit)) return { ...p, last: { unit, pass: p.pass, missing: [] } };
  const missing = NEEDS[p.pass][unit].filter((n) => !p.done.includes(n));
  const last = { unit, pass: p.pass, missing };
  if (missing.length) return { ...p, last };
  const done = [...p.done, unit];
  return p.pass === "forward" && done.length === ORDER.forward.length ? { pass: "backward", done: [], last } : { pass: p.pass, done, last };
}

/** The gradient that reaches each of `layers` layers when every layer multiplies it by `factor`. The last layer is the first to get it. */
export const chain = (factor: number, layers: number) => Array.from({ length: layers }, (_, i) => [i + 1, factor ** (layers - 1 - i)] as const);
