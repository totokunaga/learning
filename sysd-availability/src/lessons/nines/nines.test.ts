import { describe, expect, it } from "vitest";
import { downtimeSeconds } from "../shared/availability";
import { durationText } from "../shared/format";
import { dayBudgetUsed, downCells, nineCount, paint, RUNGS, zoomToSee } from "./nines";

const sum = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

describe("the nines ladder", () => {
  it("has one to five nines", () => {
    expect(RUNGS.map(nineCount)).toEqual([1, 2, 3, 4, 5]);
  });

  it("divides the yearly downtime by 10 on each rung", () => {
    const years = RUNGS.map((a) => downtimeSeconds(a, "year"));
    for (let i = 1; i < years.length; i++) expect(years[i - 1]! / years[i]!).toBeCloseTo(10, 6);
  });

  it("shows the numbers students read on the ladder", () => {
    expect(RUNGS.slice(1).map((a) => durationText(downtimeSeconds(a, "year")).en)).toEqual([
      "3.7 days",
      "8.8 hours",
      "53 minutes",
      "5.3 minutes",
    ]);
    expect(durationText(downtimeSeconds(0.999, "day")).en).toBe("1.4 minutes");
    expect(durationText(downtimeSeconds(0.99999, "day")).en).toBe("0.86 seconds");
  });
});

describe("a year drawn as squares", () => {
  it("paints 3.65 day squares at 99%: three full and one 65% full", () => {
    const year = paint(0.99, "year");
    expect(year).toHaveLength(365);
    expect(year.slice(0, 3)).toEqual([1, 1, 1]);
    expect(year[3]).toBeCloseTo(0.65, 6);
    expect(sum(year.slice(4))).toBe(0);
  });

  it("paints the same total downtime at every zoom", () => {
    for (const a of RUNGS) {
      expect(sum(paint(a, "year"))).toBeCloseTo(Math.min(365, downCells(a, "year")), 6);
      expect(sum(paint(a, "day"))).toBeCloseTo(Math.min(24, downCells(a, "day")), 6);
      expect(sum(paint(a, "hour"))).toBeCloseTo(Math.min(60, downCells(a, "hour")), 6);
    }
  });

  it("needs a closer zoom for each extra nine", () => {
    expect(RUNGS.map((a) => zoomToSee(a))).toEqual(["year", "year", "day", "hour", "hour"]);
    expect(downCells(0.99999, "hour")).toBeCloseTo(5.256, 3);
  });
});

describe("holding the service down for one day", () => {
  it("ten seconds breaks four and five nines but uses about 12% of the three-nines day", () => {
    const used = RUNGS.map((a) => dayBudgetUsed(a, 10));
    expect(used[4]!).toBeGreaterThan(1);
    expect(used[3]!).toBeGreaterThan(1);
    expect(used[2]!).toBeCloseTo(10 / 86.4, 6);
    expect(used[0]!).toBeLessThan(0.01);
  });
});
