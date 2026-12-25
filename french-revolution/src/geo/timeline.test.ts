import { describe, expect, it } from "vitest";
import { fractionOf, lanes, nearest, sortByDate, spanOf, ticks } from "./timeline";
import type { IsoDate } from "./dates";

describe("sortByDate", () => {
  it("orders by date and keeps the written order within a day", () => {
    const events = [
      { id: "valmy", date: "1792-09-20" },
      { id: "bastille", date: "1789-07-14" },
      { id: "republic-a", date: "1792-09-21" },
      { id: "republic-b", date: "1792-09-21" },
    ] as const;
    expect(sortByDate(events).map((e) => e.id)).toEqual(["bastille", "valmy", "republic-a", "republic-b"]);
  });
});

describe("the axis", () => {
  const dates: IsoDate[] = ["1789-07-14", "1792-09-21", "1799-11-09"];
  const span = spanOf(dates);

  it("places dates in proportion to the time between them", () => {
    const [a, b, c] = dates.map((d) => fractionOf(span, d)) as [number, number, number];
    expect(a).toBeGreaterThan(0);
    expect(c).toBeLessThan(1);
    // 1165 days from the Bastille to the Republic, 2605 from the Republic to Brumaire.
    expect((b - a) / (c - b)).toBeCloseTo(1165 / 2605, 6);
  });

  it("labels whole years on a ten-year span, and days on a week", () => {
    const years = ticks(span, 8);
    expect(years.every((t) => t.unit === "year" && t.date.endsWith("-01-01"))).toBe(true);
    expect(years.length).toBeLessThanOrEqual(8);
    expect(years.map((t) => t.date.slice(0, 4))).toContain("1790");

    const week = ticks(spanOf(["1789-07-12", "1789-07-17"]), 8);
    expect(week[0]!.unit).toBe("day");
    expect(week.map((t) => t.date)).toContain("1789-07-14");
  });

  it("never gives more ticks than asked", () => {
    for (const max of [2, 3, 5, 12]) expect(ticks(span, max).length).toBeLessThanOrEqual(max);
  });
});

describe("lanes", () => {
  it("stacks dots that are too close and keeps the rest on the first lane", () => {
    expect(lanes([0, 5, 8, 40, 100], 10)).toEqual([0, 1, 2, 0, 0]);
  });
});

describe("nearest", () => {
  it("finds the closest dot to a pointer", () => {
    expect(nearest([0.1, 0.4, 0.9], 0.6)).toBe(1);
    expect(nearest([0.1, 0.4, 0.9], 0.7)).toBe(2);
  });
});
