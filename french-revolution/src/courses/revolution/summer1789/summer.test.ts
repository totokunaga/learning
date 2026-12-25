import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { PARIS_VERSAILLES } from "../../../geo/views";
import { SUMMER_1789 } from "./summer";

describe("the summer of 1789", () => {
  it("runs from 5 May to 6 October in date order", () => {
    const days = SUMMER_1789.map((e) => dayNumber(e.date));
    expect([...days].sort((a, b) => a - b)).toEqual(days);
    expect(SUMMER_1789[0]!.date).toBe("1789-05-05");
    expect(SUMMER_1789.at(-1)!.date).toBe("1789-10-06");
  });

  it("puts every place on the map of Paris and Versailles", () => {
    for (const e of SUMMER_1789) {
      expect(e.at[0]).toBeGreaterThan(PARIS_VERSAILLES.west);
      expect(e.at[0]).toBeLessThan(PARIS_VERSAILLES.east);
      expect(e.at[1]).toBeGreaterThan(PARIS_VERSAILLES.south);
      expect(e.at[1]).toBeLessThan(PARIS_VERSAILLES.north);
    }
  });

  it("takes the Invalides before the Bastille on 14 July, and never stacks more than three events on one day", () => {
    const ids = SUMMER_1789.map((e) => e.id);
    expect(ids.indexOf("invalides")).toBeLessThan(ids.indexOf("bastille"));
    const perDay = new Map<string, number>();
    for (const e of SUMMER_1789) perDay.set(e.date, (perDay.get(e.date) ?? 0) + 1);
    expect(Math.max(...perDay.values())).toBeLessThanOrEqual(3);
  });
});
