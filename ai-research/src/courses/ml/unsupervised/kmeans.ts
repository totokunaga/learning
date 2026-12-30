import type { Point } from "../../../components/viz";
import { gaussian, lerp, mean, range, rng } from "../../../lib/math";
import { OLD_FAITHFUL } from "../shared/oldFaithful";

export type Dataset = {
  points: readonly Point[];
  /** What counts as one unit of distance on each axis. */
  unit: Point;
  x: Point;
  y: Point;
};

const blob = (rand: () => number, at: Point, spread: number, n: number): Point[] => range(n).map(() => [at[0] + spread * gaussian(rand), at[1] + spread * gaussian(rand)]);

function groups(): Point[] {
  const rand = rng(11);
  return [
    ...blob(rand, [2, 7.6], 0.6, 32),
    ...blob(rand, [4.6, 8], 0.55, 32),
    ...blob(rand, [7.8, 3.4], 0.75, 36),
    ...blob(rand, [2.6, 2.4], 0.7, 36),
  ];
}
function island(): Point[] {
  const rand = rng(5);
  const ring = range(80).map((): Point => {
    const angle = 2 * Math.PI * rand();
    const r = 3.6 + 0.25 * gaussian(rand);
    return [5 + r * Math.cos(angle), 5 + r * Math.sin(angle)];
  });
  return [...blob(rand, [5, 5], 0.6, 50), ...ring];
}

export type DatasetId = "geyser" | "groups" | "island";
export const DATASETS: Readonly<Record<DatasetId, Dataset>> = {
  /** The units are the standard deviations, so minutes of eruption and minutes of waiting count alike. */
  geyser: { points: OLD_FAITHFUL, unit: [1.14, 13.6], x: [1, 5.6], y: [38, 100] },
  groups: { points: groups(), unit: [1, 1], x: [0, 10], y: [0, 10] },
  island: { points: island(), unit: [1, 1], x: [0, 10], y: [0, 10] },
};

/** Four centers that end up stuck in `groups`: two of them share one group, and one covers two groups. */
export const BAD_START: readonly Point[] = [[8.6, 6.6], [9.2, 5.2], [8.6, 3.4], [7, 1.6]];

export type KMeans = {
  centers: readonly Point[];
  /** For each point, the number of the center it belongs to. `null` before the first coloring. */
  owner: readonly number[] | null;
  next: "color" | "move" | "done";
  /** How often the centers have moved. */
  moves: number;
};

const squared = (a: Point, b: Point, unit: Point) => ((a[0] - b[0]) / unit[0]) ** 2 + ((a[1] - b[1]) / unit[1]) ** 2;

export const begin = (centers: readonly Point[]): KMeans => ({ centers, owner: null, next: "color", moves: 0 });
/** Starts from `k` different data points, picked at random. */
export function randomStart(d: Dataset, k: number, rand: () => number): KMeans {
  const left = [...d.points];
  return begin(range(k).map(() => left.splice(Math.floor(rand() * left.length), 1)[0]!));
}

export function advance(s: KMeans, d: Dataset): KMeans {
  if (s.next === "color") {
    const owner = d.points.map((p) => {
      const far = s.centers.map((c) => squared(p, c, d.unit));
      return far.indexOf(Math.min(...far));
    });
    return { ...s, owner, next: s.owner?.every((o, i) => o === owner[i]) ? "done" : "move" };
  }
  if (s.next === "move") {
    const centers = s.centers.map((c, k): Point => {
      const mine = d.points.filter((_, i) => s.owner![i] === k);
      return mine.length ? [mean(mine.map((p) => p[0])), mean(mine.map((p) => p[1]))] : c;
    });
    return { ...s, centers, next: "color", moves: s.moves + 1 };
  }
  return s;
}

/** The average squared distance from each point to its own center. */
export const cost = (s: KMeans, d: Dataset) => (s.owner ? mean(d.points.map((p, i) => squared(p, s.centers[s.owner![i]!]!, d.unit))) : null);

export function finish(s: KMeans, d: Dataset): KMeans {
  while (s.next !== "done") s = advance(s, d);
  return s;
}

/** The lowest cost out of 60 random starts. */
export function bestCost(d: Dataset, k: number): number {
  const rand = rng(1);
  return Math.min(...range(60).map(() => cost(finish(randomStart(d, k, rand), d), d)!));
}

/** The next step as pictures: a coloring happens at once, and a move glides. */
export function glide(s: KMeans, d: Dataset): KMeans[] {
  const to = advance(s, d);
  if (s.next !== "move") return [to];
  const n = 9;
  return range(n).map((i) =>
    i === n - 1 ? to : { ...s, centers: s.centers.map((c, k): Point => [lerp(c[0], to.centers[k]![0], (i + 1) / n), lerp(c[1], to.centers[k]![1], (i + 1) / n)]) },
  );
}
export function glideToEnd(s: KMeans, d: Dataset): KMeans[] {
  const out: KMeans[] = [];
  while (s.next !== "done") {
    const frames = glide(s, d);
    s = frames.at(-1)!;
    out.push(...frames, ...Array<KMeans>(5).fill(s));
  }
  return out;
}

/** The part of the picture that is closer to center `k` than to any other, as a polygon. */
export function territory(k: number, centers: readonly Point[], d: Dataset): Point[] {
  const mine = centers[k]!;
  let shape: Point[] = [[d.x[0], d.y[0]], [d.x[1], d.y[0]], [d.x[1], d.y[1]], [d.x[0], d.y[1]]];
  centers.forEach((c, i) => {
    if (i === k || squared(c, mine, d.unit) === 0) return;
    /** Above zero on my side. The difference of the two squared distances changes evenly along a straight edge. */
    const side = (p: Point) => squared(p, c, d.unit) - squared(p, mine, d.unit);
    shape = shape.flatMap((p, j) => {
      const q = shape[(j + 1) % shape.length]!;
      const [a, b] = [side(p), side(q)];
      const cut: Point = [lerp(p[0], q[0], a / (a - b)), lerp(p[1], q[1], a / (a - b))];
      return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [cut] : [])];
    });
  });
  return shape;
}
