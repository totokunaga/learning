import { describe, expect, it } from "vitest";
import { contour, sampleGrid } from "../shared/contour";
import { surface } from "../shared/surface";
import { nudge } from "./chain";
import { gradient, height, unit, walk } from "./hill";
import { gapOf, NARROWEST, slopeAt, slopeBetween, WIDEST } from "./slope";

describe("secant to tangent", () => {
  it("starts far from the derivative and ends within 0.01 of it", () => {
    for (const a of [-1.5, 0, 1, 1.5]) {
      expect(Math.abs(slopeBetween(a, gapOf(WIDEST)) - slopeAt(a))).toBeGreaterThan(1);
      expect(Math.abs(slopeBetween(a, gapOf(NARROWEST)) - slopeAt(a))).toBeLessThan(0.01);
    }
  });
});

describe("hill", () => {
  it("has a gradient that matches a tiny step east and a tiny step north", () => {
    const e = 1e-5;
    for (const [x, y] of [[0, 0], [-1.5, 2], [2, -1]] as const) {
      const [gx, gy] = gradient(x, y);
      expect(gx).toBeCloseTo((height(x + e, y) - height(x - e, y)) / (2 * e), 3);
      expect(gy).toBeCloseTo((height(x, y + e) - height(x, y - e)) / (2 * e), 3);
    }
  });
  it("climbs fastest along the gradient, and stays level at a right angle to it", () => {
    const g = gradient(-0.5, 1);
    const along = (Math.atan2(g[1], g[0]) * 180) / Math.PI;
    expect(walk(g, along).kind).toBe("steepest-up");
    expect(walk(g, along + 180).kind).toBe("steepest-down");
    expect(walk(g, along + 90).kind).toBe("level");
    for (let d = 0; d < 360; d += 5) expect(walk(g, d).slope).toBeLessThanOrEqual(walk(g, along).slope + 1e-9);
  });
  it("has no direction to climb at the top", () => expect(walk(gradient(0.88, 0.58), 40).kind).toBe("flat-top"));
  it("measures directions from east, turning left", () => {
    expect(unit(90)[0]).toBeCloseTo(0);
    expect(unit(90)[1]).toBeCloseTo(1);
  });
});

describe("chain rule", () => {
  it("multiplies the two rates, and a small nudge agrees", () => {
    const c = nudge(13, 0.001);
    expect(c.product).toBe(8);
    expect(c.measured).toBeCloseTo(8, 1);
  });
  it("turns negative when the guess is too low, and 0 when it is right", () => {
    expect(nudge(11, 0.1).product).toBeLessThan(0);
    expect(nudge(12, 0.1).product).toBe(0);
  });
});

describe("contour map", () => {
  const grid = sampleGrid((x, y) => -Math.hypot(x, y), [-2, 2], [-2, 2], 40);
  it("draws the circle where the height is -1", () => {
    const { lines } = contour(grid, -1);
    expect(lines.length).toBeGreaterThan(20);
    for (const [p, q] of lines) for (const [x, y] of [p, q]) expect(Math.hypot(x, y)).toBeCloseTo(1, 1);
  });
  it("covers the inside of the circle, and nothing else", () => {
    const area = contour(grid, -1).areas.reduce((s, a) => {
      const twice = a.reduce((t, [x, y], i) => {
        const [u, v] = a[(i + 1) % a.length]!;
        return t + x * v - u * y;
      }, 0);
      return s + twice / 2;
    }, 0);
    expect(area).toBeCloseTo(Math.PI, 1);
  });
  it("draws the far side of a surface first", () => {
    const { patches, project } = surface(grid, { turn: 0, tilt: 0.7, tall: 0.3 });
    expect(patches).toHaveLength(1600);
    expect(patches[0]!.points[0]![1]).toBeLessThan(patches.at(-1)!.points[0]![1]);
    expect(project(0, 0, 0)[1]).toBeLessThan(project(0, 0, -2)[1]);
  });
});
