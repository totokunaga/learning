import { describe, expect, it } from "vitest";
import { arc, MAP_WIDTH, projection } from "./project";
import { VIEWS } from "./views";

describe("projection", () => {
  it("maps a view's corners to the corners of its SVG", () => {
    const p = projection(VIEWS.france);
    expect(p.width).toBe(MAP_WIDTH);
    const [x0, y0] = p.project([VIEWS.france.west, VIEWS.france.north]);
    const [x1, y1] = p.project([VIEWS.france.east, VIEWS.france.south]);
    expect([x0, y0]).toEqual([0, 0]);
    expect(x1).toBeCloseTo(p.width, 6);
    expect(y1).toBeCloseTo(p.height, 0);
  });

  it("keeps true distances in the middle of the map: a degree of longitude is cos(latitude) of a degree of latitude", () => {
    const v = VIEWS.france;
    const mid = (v.south + v.north) / 2;
    const p = projection(v);
    const [ax, ay] = p.project([2, mid]);
    const [bx] = p.project([3, mid]);
    const [, cy] = p.project([2, mid + 1]);
    expect((bx - ax) / (ay - cy)).toBeCloseTo(Math.cos((mid * Math.PI) / 180), 6);
  });

  it("puts Paris north of Marseille and west of Strasbourg", () => {
    const { project } = projection(VIEWS.france);
    const [paris, marseille, strasbourg] = [project([2.35, 48.86]), project([5.37, 43.3]), project([7.75, 48.58])];
    expect(paris[1]).toBeLessThan(marseille[1]);
    expect(paris[0]).toBeLessThan(strasbourg[0]);
  });

  it("writes paths that close only when asked", () => {
    const { pathOf } = projection(VIEWS.paris);
    expect(pathOf([[2.3, 48.85], [2.35, 48.86], [2.36, 48.84]])).toMatch(/^M[\d. ]+L[\d. ]+L[\d. ]+Z$/);
    expect(pathOf([[2.3, 48.85], [2.35, 48.86]], false)).not.toContain("Z");
  });
});

describe("arc", () => {
  it("bows to the left of the direction of travel and stops short by the trim", () => {
    const { d, end, length } = arc([0, 100], [100, 100], 0.2, 10);
    expect(length).toBe(100);
    const control = d.match(/Q(-?[\d.]+) (-?[\d.]+)/)!;
    expect(Number(control[2])).toBeLessThan(100); // heading east, left is up the screen
    expect(Math.hypot(end[0] - 100, end[1] - 100)).toBeCloseTo(10, 6);
  });
});
