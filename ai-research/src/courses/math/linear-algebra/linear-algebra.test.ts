import { describe, expect, it } from "vitest";
import { matmul } from "../../../lib/math";
import { multiplyFrames, SCORES, WEIGHTS } from "./multiply";
import { agreement, angle, apply, PRESETS, rank } from "./plane";

describe("plane", () => {
  it("reads the dot product's sign as agreement between arrows", () => {
    expect(agreement([2, 1], [1, 1])).toBe("same");
    expect(agreement([2, 0], [0, 3])).toBe("right-angle");
    expect(agreement([1, 1], [-1, -2])).toBe("opposite");
  });
  it("measures the angle, and has none for an arrow with no length", () => {
    expect(angle([1, 0], [0, 2])).toBeCloseTo(90);
    expect(angle([3, 3], [1, 1])).toBeCloseTo(0);
    expect(angle([0, 0], [1, 1])).toBeNull();
  });
  it("turns the plane a quarter turn to the left", () => expect(apply(PRESETS.rotate, [1, 0])).toEqual([0, 1]));
  it("flattens every point onto one line when the rank is 1", () => {
    expect(rank(PRESETS.flatten)).toBe(1);
    for (const v of [[1, 0], [0, 1], [2, -3]] as const) {
      const [x, y] = apply(PRESETS.flatten, v);
      expect(y).toBeCloseTo(x / 2);
    }
    expect(rank(PRESETS.shear)).toBe(2);
    expect(rank([[0, 0], [0, 0]])).toBe(0);
  });
});

describe("matrix multiplication", () => {
  const frames = multiplyFrames(SCORES, WEIGHTS);
  it("fills one cell per frame and ends at the full product", () => {
    expect(frames).toHaveLength(6);
    expect(frames[0]!.result.flat().filter((v) => v !== null)).toHaveLength(1);
    expect(frames.at(-1)!.result).toEqual(matmul(SCORES, WEIGHTS));
  });
});
