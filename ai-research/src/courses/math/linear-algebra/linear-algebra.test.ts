import { describe, expect, it } from "vitest";
import { matmul, range } from "../../../lib/math";
import { eigen, lineOf, look, SHAPES, singularValues } from "./eigen";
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

describe("directions a matrix only stretches", () => {
  const lined = (m: (typeof SHAPES)[keyof typeof SHAPES]) => range(360).filter((d) => look(m, d).value !== null);
  it("finds the eigenvectors of each shape at the whole degrees where v and Mv line up", () => {
    for (const m of Object.values(SHAPES)) {
      const found = eigen(m);
      if (found === "every") throw new Error("no shape stretches every arrow the same");
      const degs = found.map((e) => e.deg);
      expect([...new Set(lined(m).map(lineOf))].sort((a, b) => a - b)).toEqual([...degs].sort((a, b) => a - b));
      for (const e of found) expect(look(m, e.deg).value).toBeCloseTo(e.value, 9);
    }
  });
  it("gives the symmetric shape two directions at a right angle, one of them flipped", () => {
    expect(eigen(SHAPES.symmetric)).toEqual([{ deg: 45, value: 3 }, { deg: 135, value: -1 }]);
    expect(look(SHAPES.symmetric, 225).value).toBeCloseTo(3);
    expect(look(SHAPES.symmetric, 315).value).toBeCloseTo(-1);
  });
  it("gives the slant one direction and the rotation none", () => {
    expect(eigen(SHAPES.shear)).toEqual([{ deg: 0, value: 1 }]);
    expect(look(SHAPES.shear, 1).value).toBeNull();
    expect(eigen(SHAPES.rotate)).toEqual([]);
    for (const d of [0, 37, 90, 200]) expect(look(SHAPES.rotate, d).turn).toBeCloseTo(90);
  });
  it("stretches every arrow the same when the matrix is a plain scaling", () => expect(eigen([[2, 0], [0, 2]])).toBe("every"));
  it("reads the singular values as the longest and shortest reach of the oval", () => {
    for (const m of Object.values(SHAPES)) {
      const reach = range(3600).map((i) => Math.hypot(...look(m, i / 10).mv));
      const [big, small] = singularValues(m);
      expect(Math.max(...reach)).toBeCloseTo(big, 4);
      expect(Math.min(...reach)).toBeCloseTo(small, 4);
    }
    expect(singularValues(SHAPES.shear).map((s) => s.toFixed(2))).toEqual(["1.62", "0.62"]);
    expect(singularValues(SHAPES.symmetric)).toEqual([3, 1]);
  });
});
