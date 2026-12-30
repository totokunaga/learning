import { gaussian, rng, softmax } from "../../../lib/math";
import { backward, forward, makeNet, predict, zeroGrads, type Grads, type Net } from "../../dl/shared/net";

// ---- One teacher's guess, at a temperature ----

/** Made-up logits of a teacher looking at a photo of a car, in the spirit of the example in Hinton and others (2015). */
export const GUESSES = [
  { id: "car", logit: 10 },
  { id: "truck", logit: 4.5 },
  { id: "bus", logit: 3.5 },
  { id: "dog", logit: 0 },
  { id: "carrot", logit: -1 },
  { id: "apple", logit: -2 },
] as const;
export type Guess = (typeof GUESSES)[number]["id"];

export const soften = (T: number) => softmax(GUESSES.map((g) => g.logit), T);

/** Entropy in bits: 0 for a sure answer, log2 of the number of classes for an even spread. */
export const bits = (p: readonly number[]) => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0);

// ---- A teacher and a student on made-up points ----

export const CLASSES = ["A", "B", "C", "D", "E"] as const;
export const K = CLASSES.length;
/** The class the transfer set can leave out. */
export const LEFT_OUT = 2;
/** Each class is a cloud of points around one corner of a pentagon, and neighboring clouds overlap. */
const SPREAD = 0.4;
const CENTERS = CLASSES.map((_, k) => [Math.cos((2 * Math.PI * k) / K + Math.PI / 2), Math.sin((2 * Math.PI * k) / K + Math.PI / 2)] as const);
export const TEACHER = [2, 24, 24, K] as const;
export const STUDENT = [2, 12, K] as const;
export const TEACHER_STEPS = 250;
const STUDENT_STEPS = 400;
/** The temperature of the soft targets. In this toy the result hardly changes from T = 1 to 8, because the teacher is already unsure near the borders. */
export const T = 2;
export const PER_CLASS = [3, 6, 12] as const;
export type PerClass = (typeof PER_CLASS)[number];

export type Point = { x: readonly [number, number]; y: number };

export function points(n: number, seed: number): Point[] {
  const rand = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const y = i % K;
    return { x: [CENTERS[y]![0] + SPREAD * gaussian(rand), CENTERS[y]![1] + SPREAD * gaussian(rand)], y };
  });
}
export const TEST = points(3000, 2);

/** Adam on the weights of a `Net`, as in the page on optimizers. */
function adamFor(net: Net, rate: number) {
  const zeros = () => net.map((l) => ({ w: new Float64Array(l.w.length), b: new Float64Array(l.b.length) }));
  const [m, v] = [zeros(), zeros()];
  let t = 0;
  return (g: Grads, scale: number) => {
    t++;
    net.forEach((l, i) => {
      for (const key of ["w", "b"] as const) {
        const [p, gg, mm, vv] = [l[key], g[i]![key], m[i]![key], v[i]![key]];
        for (let k = 0; k < p.length; k++) {
          const gk = gg[k]! * scale;
          mm[k] = 0.9 * mm[k]! + 0.1 * gk;
          vv[k] = 0.999 * vv[k]! + 0.001 * gk * gk;
          p[k]! -= (rate * (mm[k]! / (1 - 0.9 ** t))) / (Math.sqrt(vv[k]! / (1 - 0.999 ** t)) + 1e-8);
        }
      }
    });
  };
}

const oneHot = (y: number) => Array.from({ length: K }, (_, k) => (k === y ? 1 : 0));

/**
 * Cross-entropy between `targets` and the net's softmax at temperature `temp`, times temp², as Hinton and others do.
 * Its slope for each logit is temp · (p − q).
 */
function fitter(net: Net, xs: readonly (readonly number[])[], targets: readonly (readonly number[])[], temp: number, rate: number) {
  const update = adamFor(net, rate);
  return () => {
    const g = zeroGrads(net);
    xs.forEach((x, i) => {
      const trace = forward(net, x);
      const p = softmax([...trace.a[net.length]!], temp);
      backward(net, trace, p.map((pk, k) => temp * (pk - targets[i]![k]!)), g);
    });
    update(g, 1 / xs.length);
  };
}

/** The teacher: a bigger net trained on 800 labeled points. */
export function teacherTrainer() {
  const data = points(800, 1);
  const net = makeNet(TEACHER, "tanh", 3);
  return { net, step: fitter(net, data.map((p) => p.x), data.map((p) => oneHot(p.y)), 1, 0.01) };
}
export function trainTeacher(): Net {
  const t = teacherTrainer();
  for (let i = 0; i < TEACHER_STEPS; i++) t.step();
  return t.net;
}

export type Targets = "hard" | "soft";

/** The few points the student learns from, with or without class C. */
export const transferSet = (perClass: PerClass, leaveOut: boolean) => points(perClass * K, 9).filter((p) => !leaveOut || p.y !== LEFT_OUT);

/** What the student is asked to match on each point: the true class, or the teacher's softened guess. */
export const targetsFor = (teacher: Net, set: readonly Point[], targets: Targets) =>
  set.map((p) => (targets === "hard" ? oneHot(p.y) : softmax([...predict(teacher, p.x)], T)));

export function trainStudent(teacher: Net, set: readonly Point[], targets: Targets, seed = 11): Net {
  const net = makeNet(STUDENT, "tanh", seed);
  const step = fitter(net, set.map((p) => p.x), targetsFor(teacher, set, targets), targets === "hard" ? 1 : T, 0.02);
  for (let i = 0; i < STUDENT_STEPS; i++) step();
  return net;
}

export const classOf = (net: Net, x: readonly number[]) => {
  const out = predict(net, x);
  return out.indexOf(Math.max(...out));
};
/** The share of test points a net gets right, over every class or only one. */
export function accuracy(net: Net, only?: number): number {
  const set = only === undefined ? TEST : TEST.filter((p) => p.y === only);
  return set.filter((p) => classOf(net, p.x) === p.y).length / set.length;
}
export const size = (sizes: readonly number[]) => sizes.slice(1).reduce((s, n, i) => s + n * (sizes[i]! + 1), 0);
/** The square the stage draws. */
export const BOX = 2.1;
