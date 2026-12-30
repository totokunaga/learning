import { describe, expect, it } from "vitest";
import { contour } from "../shared/contour";
import { DATASETS, probability, train } from "./classifier";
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
