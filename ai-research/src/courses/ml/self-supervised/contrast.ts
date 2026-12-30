import { dot, gaussian, mean, norm, range, rng, softmax, sum, type Mat } from "../../../lib/math";

/** Seven rows of seven pixels. `#` belongs to the shape. */
const SHAPES = {
  plus: ["...#...", "...#...", "...#...", "#######", "...#...", "...#...", "...#..."],
  box: [".......", ".#####.", ".#...#.", ".#...#.", ".#...#.", ".#####.", "......."],
  cross: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
  stairs: ["......#", ".....##", "....#.#", "...#..#", "..#...#", ".#....#", "#######"],
} as const;
export type ShapeId = keyof typeof SHAPES;
export const SHAPE_IDS = Object.keys(SHAPES) as ShapeId[];
export const isOn = (shape: ShapeId, row: number, col: number) => SHAPES[shape][row]![col] === "#";

/** `light` is the brightness of the background, from 0 to 1. The shape is always a fixed amount brighter. */
export type Picture = { shape: ShapeId; light: number };
export const CONTRAST = 0.35;
/** The 49 brightness values, shifted so that a medium picture is near 0. */
export const pixels = ({ shape, light }: Picture): number[] =>
  range(49).map((i) => light + (isOn(shape, Math.floor(i / 7), i % 7) ? CONTRAST : 0) - 0.42);

const LIGHTS = [0, 0.15, 0.3, 0.45, 0.6] as const;
/** The pictures the model trains on: four shapes, five backgrounds. */
export const PICTURES: readonly Picture[] = SHAPE_IDS.flatMap((shape) => LIGHTS.map((light) => ({ shape, light })));

/** What changes between the two views of a pair. The model learns to ignore it. */
export type Ignore = "light" | "shape";
/** Pictures in one list have the same source, so any two of them may form a pair. */
const SOURCES: Readonly<Record<Ignore, readonly (readonly number[])[]>> = {
  light: SHAPE_IDS.map((s) => range(PICTURES.length).filter((i) => PICTURES[i]!.shape === s)),
  shape: LIGHTS.map((l) => range(PICTURES.length).filter((i) => PICTURES[i]!.light === l)),
};

/** Two rows of 49 weights. A picture's representation is these two sums, scaled to length 1. */
export type Weights = Mat;
export function represent(w: Weights, p: Picture): number[] {
  const x = pixels(p);
  const z = w.map((row) => dot(row, x));
  const n = norm(z);
  return z.map((v) => v / n);
}

export const TEMPERATURE = 0.3;
/** Two views of each source, as picture numbers: `batch[k]` holds a pair. */
export type Batch = readonly (readonly [number, number])[];
export function sampleBatch(ignore: Ignore, rand: () => number): Batch {
  return SOURCES[ignore].map((all) => {
    const a = Math.floor(rand() * all.length);
    const b = (a + 1 + Math.floor(rand() * (all.length - 1))) % all.length;
    return [all[a]!, all[b]!] as const;
  });
}

/** For one picture of a batch: how strongly each other picture competes to be its partner. The shares add up to 1. */
export function shares(w: Weights, anchor: number, others: readonly number[]): number[] {
  const u = represent(w, PICTURES[anchor]!);
  return softmax(others.map((o) => dot(u, represent(w, PICTURES[o]!))), TEMPERATURE);
}

/** The contrastive loss (InfoNCE) of a batch, and its gradient for every weight. */
export function contrast(w: Weights, batch: Batch): { loss: number; grad: number[][] } {
  const views = batch.flat();
  const partner = (i: number) => (i % 2 === 0 ? i + 1 : i - 1);
  const x = views.map((v) => pixels(PICTURES[v]!));
  const z = x.map((xi) => w.map((row) => dot(row, xi)));
  const length = z.map(norm);
  const u = z.map((zi, i) => zi.map((v) => v / length[i]!));
  const n = views.length;
  const du = u.map(() => [0, 0]);
  const losses = range(n).map((i) => {
    const others = range(n).filter((j) => j !== i);
    const p = softmax(others.map((j) => dot(u[i]!, u[j]!)), TEMPERATURE);
    others.forEach((j, k) => {
      const pull = (p[k]! - (j === partner(i) ? 1 : 0)) / TEMPERATURE / n;
      for (const d of [0, 1]) {
        du[i]![d]! += pull * u[j]![d]!;
        du[j]![d]! += pull * u[i]![d]!;
      }
    });
    return -Math.log(p[others.indexOf(partner(i))]!);
  });
  const grad = w.map((row) => row.map(() => 0));
  du.forEach((g, i) => {
    const inward = dot(g, u[i]!);
    for (const d of [0, 1]) {
      const dz = (g[d]! - inward * u[i]![d]!) / length[i]!;
      x[i]!.forEach((v, k) => (grad[d]![k]! += dz * v));
    }
  });
  return { loss: mean(losses), grad };
}

export type Moment = { step: number; w: Weights; loss: number };
const LAST = 600;
const SHOWN = new Set([...range(20), ...range(60).map((i) => Math.round(20 + (LAST - 20) * ((i + 1) / 60) ** 1.6))]);
const RATE = 0.12;

const start = (): number[][] => {
  const rand = rng(21);
  return range(2).map(() => range(49).map(() => 0.25 * gaussian(rand)));
};
export const START: Weights = start();

export function trainContrast(ignore: Ignore): Moment[] {
  const rand = rng(6);
  let w: Weights = START;
  const out: Moment[] = [];
  for (let step = 0; step <= LAST; step++) {
    const batches = range(4).map(() => sampleBatch(ignore, rand));
    const results = batches.map((b) => contrast(w, b));
    if (SHOWN.has(step)) out.push({ step, w, loss: mean(results.map((r) => r.loss)) });
    w = w.map((row, d) => row.map((v, k) => v - RATE * mean(results.map((r) => r.grad[d]![k]!))));
  }
  return out;
}

/** How many pictures have a nearest neighbor with the same shape, and with the same background or the one next to it. */
export function neighbors(w: Weights): { shape: number; light: number } {
  const u = PICTURES.map((p) => represent(w, p));
  const nearest = u.map((a, i) => range(u.length).filter((j) => j !== i).reduce((best, j) => (dot(a, u[j]!) > dot(a, u[best]!) ? j : best)));
  return {
    shape: nearest.filter((j, i) => PICTURES[j]!.shape === PICTURES[i]!.shape).length,
    light: nearest.filter((j, i) => Math.abs(PICTURES[j]!.light - PICTURES[i]!.light) < 0.2).length,
  };
}

/** New pictures with backgrounds the model never saw in training. */
export const NEW_PICTURES: readonly Picture[] = SHAPE_IDS.flatMap((shape) => [0.07, 0.22, 0.37, 0.52].map((light) => ({ shape, light })));

export type Compare = "pixels" | "representation";
/** Names every new picture after the labeled picture that is closest to it. */
export function name(labeled: readonly number[], by: Compare, w: Weights): (ShapeId | null)[] {
  const coords = NEW_PICTURES.map((p) => (by === "pixels" ? pixels(p) : represent(w, p)));
  const far = (a: readonly number[], b: readonly number[]) => sum(a.map((v, i) => (v - b[i]!) ** 2));
  return coords.map((c) => {
    if (labeled.length === 0) return null;
    const nearest = labeled.reduce((best, j) => (far(c, coords[j]!) < far(c, coords[best]!) ? j : best));
    return NEW_PICTURES[nearest]!.shape;
  });
}
/** Right answers among the pictures without a label. */
export const score = (labeled: readonly number[], by: Compare, w: Weights) =>
  name(labeled, by, w).filter((s, i) => !labeled.includes(i) && s === NEW_PICTURES[i]!.shape).length;

/** One picture of each shape, each with a random background. */
export const oneOfEach = (rand: () => number): number[] => SHAPE_IDS.map((_, s) => s * 4 + Math.floor(rand() * 4));
