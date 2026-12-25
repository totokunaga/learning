import { describe, expect, it } from "vitest";
import { GREER_GROUPS, GREER_REGIONS, GREER_TOTAL, PARIS_TRIBUNAL, daysIn, perWeek, percentOf, radiusFor, squares } from "./greer";

describe("Greer's count of death sentences", () => {
  it("adds the ten regions up to 16,594 over 86 departments", () => {
    expect(GREER_REGIONS.reduce((sum, r) => sum + r.deaths, 0)).toBe(GREER_TOTAL);
    expect(GREER_REGIONS.reduce((sum, r) => sum + r.departments, 0)).toBe(86);
  });

  it("puts about half in the West, a fifth in the Southeast, and a sixth in Paris", () => {
    const share = (id: string) => percentOf(GREER_REGIONS.find((r) => r.id === id)!.deaths);
    expect(share("west")).toBe(52);
    expect(share("southeast")).toBe(19);
    expect(share("paris")).toBe(16);
  });

  it("lists the regions from the most sentences to the fewest", () => {
    const counts = GREER_REGIONS.map((r) => r.deaths);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("sizes circles by area, so four times the deaths doubles the radius", () => {
    expect(radiusFor(8674, 8674, 90)).toBe(90);
    expect(radiusFor(8674 / 4, 8674, 90)).toBeCloseTo(45);
  });
});

describe("the Paris tribunal before and after 22 Prairial", () => {
  const [before, after] = PARIS_TRIBUNAL as [(typeof PARIS_TRIBUNAL)[number], (typeof PARIS_TRIBUNAL)[number]];

  it("sentenced more people in 48 days than in the 14 months before", () => {
    expect(daysIn(after)).toBe(48);
    expect(daysIn(before)).toBeGreaterThan(420);
    expect(after.deaths).toBeGreaterThan(before.deaths);
  });

  it("went from about 20 a week to about 200", () => {
    expect(Math.round(perWeek(before))).toBe(20);
    expect(Math.round(perWeek(after) / 10) * 10).toBe(200);
    expect(perWeek(after) / perWeek(before)).toBeGreaterThan(9);
  });
});

describe("who was sentenced", () => {
  it("makes the Third Estate 85 percent", () => {
    const third = GREER_GROUPS.filter((g) => !["nobles", "clergy"].includes(g.id)).reduce((s, g) => s + g.percent, 0);
    expect(third).toBe(85);
    expect(GREER_GROUPS.reduce((s, g) => s + g.percent, 0)).toBe(100);
  });

  it("draws 200 squares, half a percent each", () => {
    const grid = squares(GREER_GROUPS, 200);
    expect(grid).toHaveLength(200);
    expect(grid.filter((g) => g === "nobles")).toHaveLength(17);
    expect(grid.filter((g) => g === "clergy")).toHaveLength(13);
  });
});
