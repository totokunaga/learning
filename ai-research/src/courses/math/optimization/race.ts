import type { V2 } from "../linear-algebra/plane";
import type { Field, Span } from "../shared/contour";

export type GroundId = "ravine" | "saddle";
type Ground = {
  loss: Field;
  gradient: (x: number, y: number) => V2;
  start: V2;
  levels: readonly number[];
  goals: readonly V2[];
  /** The part of the ground that is drawn. */
  x: Span;
  y: Span;
};

export const GROUNDS: Readonly<Record<GroundId, Ground>> = {
  /** The slope changes 60 times faster across than along. */
  ravine: {
    loss: (x, y) => 0.05 * x ** 2 + 3 * y ** 2,
    gradient: (x, y) => [0.1 * x, 6 * y],
    start: [-3.6, 1.2],
    levels: [0.05, 0.3, 0.8, 1.6, 2.8, 4.5, 6.7, 9.5],
    goals: [[0, 0]],
    x: [-4, 4],
    y: [-2, 2],
  },
  /** Flat at the center: a valley from left to right, a ridge from top to bottom. The lowest points are at y = 2 and y = -2. */
  saddle: {
    loss: (x, y) => 0.15 * x ** 2 + (y ** 2 - 4) ** 2 / 40,
    gradient: (x, y) => [0.3 * x, (y * (y ** 2 - 4)) / 10],
    start: [-3.4, 0.05],
    levels: [0.02, 0.09, 0.2, 0.32, 0.41, 0.7, 1.2, 1.9],
    goals: [[0, 2], [0, -2]],
    x: [-3.8, 3.8],
    y: [-3, 3],
  },
};

/** On the saddle ground, the gradient has no up-or-down part along y = 0, so a start near that line heads straight for the saddle point. */
export const towardSaddle = ([, y]: V2) => Math.abs(y) <= 0.1;

export type RacerId = "sgd" | "momentum" | "adam";
/** Chosen by hand. Each one works on both grounds, and none is tuned to win. */
export const RATES: Readonly<Record<RacerId, number>> = { sgd: 0.15, momentum: 0.04, adam: 0.125 };
const MOMENTUM = 0.9;
const ADAM = { b1: 0.9, b2: 0.999, eps: 1e-8 } as const;
export const RACE_STEPS = 80;

type Memory = { m: V2; v: V2; t: number };
type Rule = (g: V2, s: Memory, rate: number) => { step: V2; memory: Memory };
const each = (f: (i: 0 | 1) => number): V2 => [f(0), f(1)];

export const RULES: Readonly<Record<RacerId, Rule>> = {
  sgd: (g, s, rate) => ({ step: each((i) => rate * g[i]), memory: s }),
  /** m remembers past gradients, and each step fades them by 10%. */
  momentum: (g, s, rate) => {
    const m = each((i) => MOMENTUM * s.m[i] + g[i]);
    return { step: each((i) => rate * m[i]), memory: { ...s, m } };
  },
  /** Kingma and Ba, 2015. m is the recent average gradient and v is its recent average square. */
  adam: (g, s, rate) => {
    const t = s.t + 1;
    const m = each((i) => ADAM.b1 * s.m[i] + (1 - ADAM.b1) * g[i]);
    const v = each((i) => ADAM.b2 * s.v[i] + (1 - ADAM.b2) * g[i] ** 2);
    const step = each((i) => (rate * (m[i] / (1 - ADAM.b1 ** t))) / (Math.sqrt(v[i] / (1 - ADAM.b2 ** t)) + ADAM.eps));
    return { step, memory: { m, v, t } };
  },
};

type Racer = {
  path: readonly V2[];
  losses: readonly number[];
  /** The first step after which the loss stays under `DONE`. */
  arrived: number | null;
};
const DONE = 0.05;

export function race(ground: GroundId, id: RacerId, start: V2, boost: number): Racer {
  const { loss, gradient } = GROUNDS[ground];
  const path: V2[] = [start];
  let memory: Memory = { m: [0, 0], v: [0, 0], t: 0 };
  for (let k = 0; k < RACE_STEPS; k++) {
    const [x, y] = path.at(-1)!;
    const out = RULES[id](gradient(x, y), memory, RATES[id] * boost);
    memory = out.memory;
    /** A run that blows up stays at the edge of what numbers can show. */
    const keep = (v: number) => Math.max(-1e3, Math.min(1e3, v));
    path.push([keep(x - out.step[0]), keep(y - out.step[1])]);
  }
  const losses = path.map(([x, y]) => loss(x, y));
  let stays = losses.length;
  while (stays > 0 && losses[stays - 1]! < DONE) stays--;
  return { path, losses, arrived: stays === losses.length ? null : stays };
}
