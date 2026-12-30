import { range, rng, sampleIndex, sum } from "../../../lib/math";
import type { Point } from "../../../components/viz";

export type GameId = "fair" | "loaded" | "ticket";
type Game = {
  /** What each outcome is worth, and how likely it is. */
  values: readonly number[];
  probs: readonly number[];
  /** The part of the scale the chart shows for the average. */
  span: readonly [number, number];
  /**
   * The draws needed before the 95% interval catches the truth about 95 times in 100. The rule leans on the average
   * being close to a bell curve. A die gets there in about 30 draws. The ticket is lopsided, so 30 draws catch it only
   * about 85 times in 100, and it takes a few hundred.
   */
  enough: number;
};
export const GAMES: Readonly<Record<GameId, Game>> = {
  fair: { values: [1, 2, 3, 4, 5, 6], probs: range(6).map(() => 1 / 6), span: [1, 6], enough: 30 },
  loaded: { values: [1, 2, 3, 4, 5, 6], probs: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5], span: [1, 6], enough: 30 },
  ticket: { values: [0, 100], probs: [0.9, 0.1], span: [0, 40], enough: 300 },
};
export const MOST = 10_000;

export const expected = ({ values, probs }: Game) => sum(values.map((v, i) => v * probs[i]!));
export const spread = (g: Game) => Math.sqrt(sum(g.values.map((v, i) => g.probs[i]! * (v - expected(g)) ** 2)));

/** What is known after the first `n` draws, for every `n`. Index 0 is "no draws yet". */
type Run = { picks: readonly number[]; totals: readonly number[]; squares: readonly number[]; enough: number };

export function play({ values, probs, enough }: Game, seed: number): Run {
  const rand = rng(seed);
  const picks = range(MOST).map(() => sampleIndex(probs, rand));
  const [totals, squares] = [[0], [0]];
  for (const p of picks) {
    totals.push(totals.at(-1)! + values[p]!);
    squares.push(squares.at(-1)! + values[p]! ** 2);
  }
  return { picks, totals, squares, enough };
}

type Estimate = {
  n: number;
  average: number;
  /** Half the width of the 95% confidence interval. `null` when there are too few draws for the rule to be fair. */
  margin: number | null;
};

export function estimate(run: Run, n: number): Estimate {
  const average = run.totals[n]! / n;
  if (n < run.enough) return { n, average, margin: null };
  const variance = (run.squares[n]! / n - average ** 2) * (n / (n - 1));
  return { n, average, margin: variance > 0 ? (1.96 * Math.sqrt(variance)) / Math.sqrt(n) : null };
}

/** Estimates at evenly spaced places on a log scale, up to `n`. Enough for a smooth line. */
export function history(run: Run, n: number, points = 140): Estimate[] {
  const at = new Set(range(points + 1).map((i) => Math.round(MOST ** (i / points))).filter((k) => k <= n));
  if (n > 0) at.add(n);
  return [...at].sort((a, b) => a - b).map((k) => estimate(run, k));
}

export const line = (h: readonly Estimate[], pick: (e: Estimate) => number): Point[] => h.map((e) => [e.n, pick(e)]);
