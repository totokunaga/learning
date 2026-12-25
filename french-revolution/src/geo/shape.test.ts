import { describe, expect, it } from "vitest";
import { centroid, clipLine, encodePath, insideEvenOdd, parsePath, ringArea, simplifyLine, simplifyRing } from "./shape";
import type { XY } from "./project";

describe("simplify", () => {
  it("drops points closer than the tolerance and keeps the corners", () => {
    const line: XY[] = [[0, 0], [5, 0.1], [10, 0], [10, 5], [10.1, 10]];
    expect(simplifyLine(line, 0.5)).toEqual([[0, 0], [10, 0], [10.1, 10]]);
  });

  it("keeps a ring a ring", () => {
    const circle: XY[] = Array.from({ length: 200 }, (_, i) => [Math.cos((i / 200) * 2 * Math.PI) * 100, Math.sin((i / 200) * 2 * Math.PI) * 100]);
    const kept = simplifyRing(circle, 1);
    expect(kept.length).toBeLessThan(40);
    expect(kept.length).toBeGreaterThan(8);
    expect(ringArea(kept) / ringArea(circle)).toBeGreaterThan(0.97);
  });
});

describe("clipLine", () => {
  const rect = { x0: 0, y0: 0, x1: 10, y1: 10 };
  it("cuts a line where it crosses the edge", () => {
    expect(clipLine([[-5, 5], [5, 5]], rect)).toEqual([[[0, 5], [5, 5]]]);
  });
  it("splits a line that leaves and comes back", () => {
    const pieces = clipLine([[2, 2], [2, 20], [8, 20], [8, 2]], rect);
    expect(pieces).toEqual([[[2, 2], [2, 10]], [[8, 10], [8, 2]]]);
  });
  it("drops a line that never enters", () => {
    expect(clipLine([[20, 20], [30, 30]], rect)).toEqual([]);
  });
});

describe("paths", () => {
  it("reads back what it writes, to a tenth of a unit", () => {
    const rings: XY[][] = [[[0, 0], [100.04, 0], [100, 50.26], [0.5, 49.94]], [[20, 20], [30, 20], [25, 30]]];
    const back = parsePath(encodePath(rings, true));
    expect(back).toHaveLength(2);
    back.flat().forEach(([x, y], i) => {
      const [ox, oy] = rings.flat()[i]!;
      expect(Math.abs(x - ox)).toBeLessThanOrEqual(0.05 + 1e-9);
      expect(Math.abs(y - oy)).toBeLessThanOrEqual(0.05 + 1e-9);
    });
  });

  it("fills holes the way SVG's evenodd rule does", () => {
    const square: XY[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const hole: XY[] = [[4, 4], [6, 4], [6, 6], [4, 6]];
    expect(insideEvenOdd([square, hole], [2, 2])).toBe(true);
    expect(insideEvenOdd([square, hole], [5, 5])).toBe(false);
    expect(centroid(square)).toEqual([5, 5]);
  });
});
