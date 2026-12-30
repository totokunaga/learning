import { describe, expect, it } from "vitest";
import { gaussian, linspace, matmul, mean, range, rng, sampleIndex, softmax, sum, variance } from "./math";

describe("math helpers", () => {
  it("multiplies matrices row by column", () => {
    expect(matmul([[1, 2], [3, 4], [5, 6]], [[1, 0, 2], [0, 1, 3]])).toEqual([[1, 2, 8], [3, 4, 18], [5, 6, 28]]);
  });
  it("turns scores into probabilities, even for huge scores", () => {
    expect(sum(softmax([1000, 999, -1000]))).toBeCloseTo(1);
    expect(softmax([2, 0], 100)[0]).toBeCloseTo(0.505, 2);
  });
  it("spaces numbers evenly, with both ends", () => expect(linspace(0, 1, 5)).toEqual([0, 0.25, 0.5, 0.75, 1]));
  it("draws bell-curve numbers with mean 0 and variance 1, the same for the same seed", () => {
    const r = rng(1);
    const v = range(20000).map(() => gaussian(r));
    expect(mean(v)).toBeCloseTo(0, 1);
    expect(variance(v)).toBeCloseTo(1, 1);
    expect(rng(7)()).toBe(rng(7)());
  });
  it("samples each index as often as its probability says", () => {
    const r = rng(3);
    const hits = range(20000).filter(() => sampleIndex([0.2, 0.8], r) === 1).length;
    expect(hits / 20000).toBeCloseTo(0.8, 1);
  });
});
