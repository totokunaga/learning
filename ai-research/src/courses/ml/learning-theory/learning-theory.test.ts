import { describe, expect, it } from "vitest";
import { mean, range, rng } from "../../../lib/math";
import { leastSquares, solve } from "../shared/linear";
import { drawSet, errorsAt, fit, valueOf } from "./fits";
import { examplesFor, histogram, play, widestGap } from "./guessers";
import { drawn, labelings, separate } from "./shatter";
import type { Point } from "../../../components/viz";

describe("solving for weights", () => {
  it("solves a square system, even when a row swap is needed", () => {
    const x = solve([[0, 2], [3, 1]], [4, 11]);
    expect(x[0]).toBeCloseTo(3);
    expect(x[1]).toBeCloseTo(2);
  });
  it("takes the smallest weights when many would do", () => {
    const w = leastSquares([[1, 1]], [2]);
    expect(w[0]).toBeCloseTo(1);
    expect(w[1]).toBeCloseTo(1);
  });
});

describe("coin tossers", () => {
  it("makes the luckiest look better as more of them play, while the average stays at one half", () => {
    const rand = rng(2);
    const few = play(3, 50, rand);
    const many = play(3000, 50, rand);
    expect(Math.min(...many)).toBeLessThan(Math.min(...few));
    expect(mean(many) / 50).toBeCloseTo(0.5, 1);
    expect(Math.min(...many) / 50).toBeLessThan(0.35);
  });
  it("keeps every gap inside the bound in at least 95 of 100 rounds", () => {
    const rand = rng(8);
    const broken = range(100).filter(() => play(100, 50, rand).some((w) => Math.abs(w / 50 - 0.5) > widestGap(100, 50)));
    expect(broken.length).toBeLessThanOrEqual(5);
  });
  it("asks for four times the examples for half the gap, and only a few more for more guessers", () => {
    expect(examplesFor(100, 0.05) / examplesFor(100, 0.1)).toBeCloseTo(4, 1);
    expect(examplesFor(1000, 0.05) / examplesFor(1, 0.05)).toBeLessThan(3);
  });
  it("counts every guesser once", () => {
    expect(histogram([0, 5, 5, 10], 10).reduce((a, b) => a + b)).toBe(4);
  });
});

describe("shattering", () => {
  const possible = (points: readonly Point[]) => labelings(points.length).filter((l) => separate(points, l)).length;
  it("produces all 8 labelings of a triangle, but not of three points in a row", () => {
    expect(possible([[1, 1], [8, 2], [4, 7]])).toBe(8);
    expect(possible([[1, 1], [3, 3], [5, 5]])).toBe(6);
  });
  it("never produces all 16 labelings of four points", () => {
    const rand = rng(4);
    expect(possible([[2, 2], [8, 2], [8, 8], [2, 8]])).toBe(14);
    expect(possible([[1, 1], [9, 1], [5, 9], [5, 4]])).toBe(14);
    for (let i = 0; i < 60; i++) expect(possible(range(4).map((): Point => [rand() * 10, rand() * 10]))).toBe(14);
  });
  it("draws a line with each color on its own side", () => {
    const points: Point[] = [[1, 1], [8, 2], [4, 7]];
    for (const labels of labelings(3)) {
      const b = separate(points, labels)!;
      points.forEach(([x, y], i) => expect(x * b.normal[0] + y * b.normal[1] > b.offset).toBe(labels[i]));
      if (new Set(labels).size > 1) expect(drawn(b, 10)).not.toBeNull();
    }
  });
});

describe("double descent", () => {
  it("falls, rises to a peak at 12 parameters for 12 examples, and falls again", () => {
    const [p1, p4, p8, p12, p100] = [1, 4, 8, 12, 100].map((p) => errorsAt(p, 80).test) as [number, number, number, number, number];
    expect(p4).toBeLessThan(p1 / 5);
    expect(p8).toBeGreaterThan(p4);
    expect(p12).toBeGreaterThan(p8 * 2);
    expect(p100).toBeLessThan(p12 / 2);
    expect(p100).toBeGreaterThan(p4);
  });
  it("trades bias for variance on the way up", () => {
    const [simple, flexible] = [errorsAt(2, 80), errorsAt(11, 80)];
    expect(simple.bias).toBeGreaterThan(simple.variance * 5);
    expect(flexible.variance).toBeGreaterThan(flexible.bias * 5);
  });
  it("hits every training point once there are enough parameters", () => {
    const set = drawSet(rng(1));
    for (const p of [12, 40]) for (const [x, y] of set) expect(valueOf(fit(set, p), x)).toBeCloseTo(y, 3);
  });
});
