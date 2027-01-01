import { describe, expect, it } from "vitest";
import { contour } from "../shared/contour";
import { DATASETS, DOMAIN, probability, train } from "./classifier";
import { ask, best, grow, guess, leaves, mistakes, seed, tally, wrong } from "./tree";
import { ERUPTIONS, WRONG_RECORD, bestLine, descend, loss, predict } from "./line";
import { runLoop } from "./loop";

describe("fitting a line", () => {
  it("measures the loss as the average squared miss", () => {
    expect(loss({ w: 1, b: 0 }, [[1, 1], [2, 5]])).toBe(4.5);
  });
  it("reaches the best line by gradient descent from a bad start", () => {
    const end = descend({ w: -9, b: 105 }, ERUPTIONS).at(-1)!;
    expect(end.line.w).toBeCloseTo(bestLine(ERUPTIONS).w, 2);
    expect(end.loss).toBeCloseTo(loss(bestLine(ERUPTIONS), ERUPTIONS), 3);
  });
  it("ends each run with a lower loss than it began with", () => {
    const run = descend({ w: 0, b: 40 }, ERUPTIONS);
    expect(run.at(-1)!.loss).toBeLessThan(run[0]!.loss / 5);
  });
  it("lets one wrong record pull the prediction for a short eruption up by several minutes", () => {
    const pulled = bestLine([...ERUPTIONS, WRONG_RECORD]);
    expect(predict(pulled, 2) - predict(bestLine(ERUPTIONS), 2)).toBeGreaterThan(8);
  });
  it("prints what the Python program on the page prints", () => {
    const { line, loss: last } = runLoop(2000);
    expect([line.w, line.b, last].map((v) => v.toFixed(2))).toEqual(["8.86", "38.14", "9.52"]);
  });
});

describe("telling flowers apart", () => {
  it("starts at one half for every flower, with a loss of log 2", () => {
    const start = train(DATASETS.iris, "plain")[0]!;
    expect(probability(start.model, [6, 2.3])).toBe(0.5);
    expect(start.loss).toBeCloseTo(Math.log(2));
  });
  it("separates most real irises with a straight boundary", () => {
    const end = train(DATASETS.iris, "plain").at(-1)!;
    expect(end.right).toBe(94);
    expect(probability(end.model, [3.5, 1])).toBeLessThan(0.01);
    expect(probability(end.model, [6.3, 2.4])).toBeGreaterThan(0.99);
  });
  it("needs squared features to separate the island", () => {
    const all = DATASETS.island.length;
    expect(train(DATASETS.island, "plain").at(-1)!.right).toBeLessThan(all * 0.7);
    expect(train(DATASETS.island, "squares").at(-1)!.right).toBe(all);
  });
});

describe("contour", () => {
  it("finds the circle where x² + y² is 1", () => {
    const grid = Array.from({ length: 41 }, (_, i) => -2 + i * 0.1);
    const segments = contour((x, y) => x * x + y * y, grid, grid, 1);
    expect(segments.length).toBeGreaterThan(20);
    for (const [[x, y]] of segments) expect(Math.hypot(x, y)).toBeCloseTo(1, 1);
  });
});

describe("asking one question at a time", () => {
  const box = [DOMAIN.x, DOMAIN.y] as const;
  const everyone = (n: number) => Array.from({ length: n }, (_, i) => i);
  it("boxes in the island with four questions, where a straight line fails", () => {
    const steps = grow(DATASETS.island, box);
    expect(steps.map((t) => mistakes(t, DATASETS.island))).toEqual([32, 14, 6, 2, 0]);
  });
  it("first asks whether the petal width of a real iris is below 1.75 cm", () => {
    const q = best(everyone(100), DATASETS.iris)!;
    expect(q.axis).toBe(1);
    expect(q.at).toBeCloseTo(1.75);
    expect(mistakes(ask(seed(DATASETS.iris, box), "", q, DATASETS.iris), DATASETS.iris)).toBe(6);
  });
  it("never gets every real iris right, because two of different kinds share one spot", () => {
    const end = grow(DATASETS.iris, box).at(-1)!;
    expect(mistakes(end, DATASETS.iris)).toBe(1);
    const shared = DATASETS.iris.filter((d) => d.at[0] === 4.8 && d.at[1] === 1.8).map((d) => d.label);
    expect(new Set(shared)).toEqual(new Set([0, 1]));
    const stuck = leaves(end).find((l) => wrong(l.rows, DATASETS.iris) > 0)!;
    expect(stuck.rows.some((r) => DATASETS.iris[r]!.at.join() === "4.8,1.8")).toBe(true);
  });
  it("keeps every flower in exactly one region, inside that region's box", () => {
    for (const data of [DATASETS.island, DATASETS.iris]) {
      const all = leaves(grow(data, box).at(-1)!);
      expect(all.flatMap((l) => l.rows).sort((a, b) => a - b)).toEqual(everyone(data.length));
      for (const l of all)
        for (const r of l.rows)
          for (const axis of [0, 1] as const) {
            expect(data[r]!.at[axis]).toBeGreaterThanOrEqual(l.box[axis][0]);
            expect(data[r]!.at[axis]).toBeLessThanOrEqual(l.box[axis][1]);
          }
    }
  });
  it("never raises the mistakes when the computer asks, and names a tie with no guess", () => {
    for (const data of [DATASETS.island, DATASETS.iris]) {
      const m = grow(data, box).map((t) => mistakes(t, data));
      for (let i = 1; i < m.length; i++) expect(m[i]).toBeLessThanOrEqual(m[i - 1]!);
    }
    expect(guess(everyone(64), DATASETS.island)).toBeNull();
    expect(tally(everyone(64), DATASETS.island)).toEqual([32, 32]);
  });
});
