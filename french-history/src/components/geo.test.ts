import { describe, expect, it } from "vitest";
import { CORSICA, MAINLAND, MAP_HEIGHT, MAP_WIDTH, PLACES, project, type LonLat } from "./geo";

describe("France map projection", () => {
  it("puts the outline and every shared place inside the map", () => {
    for (const p of [...MAINLAND, ...CORSICA, ...Object.values(PLACES)]) {
      const [x, y] = project(p);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(MAP_HEIGHT);
    }
  });

  it("draws outlines that never cross themselves", () => {
    const cross = (a: LonLat, b: LonLat, c: LonLat, d: LonLat) => {
      const side = (p: LonLat, q: LonLat, r: LonLat) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
      return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
    };
    for (const ring of [MAINLAND, CORSICA]) {
      const edges = ring.map((p, i) => [p, ring[(i + 1) % ring.length]!] as const);
      const crossings = edges.flatMap(([a, b], i) =>
        edges.slice(i + 2).filter(([c, d]) => cross(a, b, c, d)).map(() => `edge ${i} at ${a}`),
      );
      expect(crossings).toEqual([]);
    }
  });

  it("draws north up and east right", () => {
    expect(project(PLACES.calais)[1]).toBeLessThan(project(PLACES.marseille)[1]);
    expect(project(PLACES.bordeaux)[0]).toBeLessThan(project(PLACES.lyon)[0]);
  });
});
