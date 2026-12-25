import { describe, expect, it } from "vitest";
import { dayNumber, toRepublican } from "../../../geo/dates";
import { SWINGS, TILT, overturnedSoFar, troopsSoFar } from "./swings";

describe("the Directory's see-saw", () => {
  it("runs in date order from Prairial Year III to Brumaire Year VIII", () => {
    const days = SWINGS.map((s) => dayNumber(s.date));
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect(toRepublican(SWINGS[0]!.date)).toEqual({ year: 3, month: 9, day: 1 });
    expect(toRepublican(SWINGS.at(-1)!.date)).toEqual({ year: 8, month: 2, day: 18 });
  });

  it("names each coup by its Republican date", () => {
    const rep = (id: string) => toRepublican(SWINGS.find((s) => s.id === id)!.date);
    expect(rep("vendemiaire4")).toEqual({ year: 4, month: 1, day: 13 });
    expect(rep("fructidor5")).toEqual({ year: 5, month: 12, day: 18 });
    expect(rep("floreal6")).toEqual({ year: 6, month: 8, day: 22 });
    expect(rep("prairial7")).toEqual({ year: 7, month: 9, day: 30 });
  });

  it("strikes left and right in turn until the blows come from inside", () => {
    const sides = SWINGS.map((s) => s.side);
    expect(sides.slice(0, 5)).toEqual(["left", "right", "left", "right", "left"]);
    expect(sides.slice(5)).toEqual(["inside", "inside"]);
    expect(TILT.left).toBeLessThan(0);
    expect(TILT.right).toBeGreaterThan(0);
  });

  it("calls in soldiers four times, the last time to end the Directory itself", () => {
    expect(troopsSoFar(SWINGS.length - 1)).toBe(4);
    expect(troopsSoFar(SWINGS.length - 2)).toBe(3);
  });

  it("cancels the voters' choice twice, in 1797 and in 1798", () => {
    expect(SWINGS.filter((s) => s.overturned).map((s) => s.date.slice(0, 4))).toEqual(["1797", "1798"]);
    expect(overturnedSoFar(2)).toBe(0);
    expect(overturnedSoFar(SWINGS.length - 1)).toBe(2);
  });
});
