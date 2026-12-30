import type { Point } from "../../../components/viz";
import { mean, sum } from "../../../lib/math";
import { OLD_FAITHFUL } from "../shared/oldFaithful";

/** Every 23rd eruption of the 272, starting with the first. */
export const ERUPTIONS: readonly Point[] = OLD_FAITHFUL.filter((_, i) => i % 23 === 0);
/** Made up: someone wrote down the wrong time. */
export const WRONG_RECORD: Point = [1.9, 105];

/** The prediction is `w * x + b`. */
export type Line = { w: number; b: number };

export const predict = ({ w, b }: Line, x: number) => w * x + b;
export const loss = (line: Line, data: readonly Point[]) => mean(data.map(([x, y]) => (predict(line, x) - y) ** 2));

export const through = ([x1, y1]: Point, [x2, y2]: Point): Line => {
  const w = (y2 - y1) / (x2 - x1);
  return { w, b: y1 - w * x1 };
};

/** The line with the smallest loss, straight from the textbook formula. */
export function bestLine(data: readonly Point[]): Line {
  const [mx, my] = [mean(data.map((p) => p[0])), mean(data.map((p) => p[1]))];
  const w = sum(data.map(([x, y]) => (x - mx) * (y - my))) / sum(data.map(([x]) => (x - mx) ** 2));
  return { w, b: my - w * mx };
}

export function gradient(line: Line, data: readonly Point[]): { dw: number; db: number } {
  const errors = data.map(([x, y]) => predict(line, x) - y);
  return { dw: mean(errors.map((e, i) => 2 * e * data[i]![0])), db: mean(errors.map((e) => 2 * e)) };
}

export const LEARNING_RATE = 0.05;
export const step = (line: Line, data: readonly Point[], rate = LEARNING_RATE): Line => {
  const { dw, db } = gradient(line, data);
  return { w: line.w - rate * dw, b: line.b - rate * db };
};

export type Checkpoint = { step: number; line: Line; loss: number };
/** Steps to draw: every one at first, then further apart, because later steps move the line very little. */
const SHOWN = new Set([...Array(13).keys(), ...Array.from({ length: 48 }, (_, i) => Math.round(13 * 1.105 ** i))]);
const LAST = Math.max(...SHOWN);

export function descend(start: Line, data: readonly Point[]): Checkpoint[] {
  const out: Checkpoint[] = [];
  let line = start;
  for (let s = 0; s <= LAST; s++) {
    if (SHOWN.has(s)) out.push({ step: s, line, loss: loss(line, data) });
    line = step(line, data);
  }
  return out;
}
