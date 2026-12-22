import { describe, expect, it } from "vitest";
import { CORSICA, MAINLAND, MAP_HEIGHT, MAP_WIDTH, PLACES, project } from "./geo";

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

  it("draws north up and east right", () => {
    expect(project(PLACES.calais)[1]).toBeLessThan(project(PLACES.marseille)[1]);
    expect(project(PLACES.bordeaux)[0]).toBeLessThan(project(PLACES.lyon)[0]);
  });
});
