import { describe, expect, it } from "vitest";
import { softmax, sum } from "../../../lib/math";
import { attend, averages, freedom } from "./attend";
import { asks, rowsThatChange, runHead, wordsOf } from "./sentence";

describe("attention", () => {
  it("matches a small example worked out by hand", () => {
    const r = attend([[2, 0]], [[1, 0], [0, 1]], [[10], [20]]);
    expect(r.scores).toEqual([[2, 0]]);
    const w = Math.exp(2 / Math.SQRT2) / (Math.exp(2 / Math.SQRT2) + 1);
    expect(r.weights[0]![0]).toBeCloseTo(w);
    expect(r.out[0]![0]).toBeCloseTo(10 * w + 20 * (1 - w));
  });
  it("hides later tokens completely, and keeps every row adding up to 1", () => {
    const m = [[1, 2], [3, 1], [0, 2]];
    const r = attend(m, m, m, { causal: true });
    r.weights.forEach((row, i) => {
      expect(sum(row)).toBeCloseTo(1);
      row.forEach((w, j) => j > i && expect(w).toBe(0));
    });
  });
});

describe.each(["en", "ja"] as const)("the two heads (%s)", (l) => {
  const noun = l === "en" ? 1 : 0;
  it("point the pronoun at the noun in head 1, and at the last word in head 2", () => {
    expect(wordsOf("happy", l)).toHaveLength(7);
    expect(runHead("who", "hungry", l, false).weights[4]![noun]).toBeGreaterThan(0.9);
    expect(runHead("how", "hungry", l, false).weights[4]![6]).toBeGreaterThan(0.9);
  });
  it("leak the last word into every row without a mask, and only into the last row with it", () => {
    expect(rowsThatChange("how", l, false)).toEqual(Array(7).fill(true));
    expect(rowsThatChange("how", l, true)).toEqual([false, false, false, false, false, false, true]);
  });
  it("lets only the noun and the pronoun look for a state in head 2", () => {
    expect([0, 1, 2, 3, 4, 5, 6].filter((i) => asks("how", l, i))).toEqual([noun, 4]);
  });
});

it("keeps the weights the same for every size when the scores are divided, and saturates when they are not", () => {
  const [small, large] = [averages(4, 6), averages(256, 6)];
  expect(large.spread).toBeGreaterThan(14);
  expect(large.spread).toBeLessThan(18);
  expect(large.top.plain).toBeGreaterThan(0.9);
  expect(Math.abs(large.top.scaled - small.top.scaled)).toBeLessThan(0.05);
  expect(large.free.scaled / large.free.plain).toBeGreaterThan(8);
});

it("gives the numbers of the worked example in the square-root section", () => {
  const signs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((m) => [0, 1, 2, 3].reduce((s, b) => s + ((m >> b) & 1 ? 1 : -1), 0));
  expect(sum(signs.map((s) => s * s)) / signs.length).toBe(4);
  const soft = softmax([1, 0, -1]);
  expect(soft.map((p) => p.toFixed(2))).toEqual(["0.67", "0.24", "0.09"]);
  expect(freedom(soft).toFixed(2)).toBe("0.49");
  const hard = softmax([8, 0, -8]);
  expect(hard.slice(0, 2).map((p) => p.toFixed(4))).toEqual(["0.9997", "0.0003"]);
  expect(hard[2]).toBeLessThan(1e-6);
  expect(freedom(hard).toFixed(4)).toBe("0.0007");
});
