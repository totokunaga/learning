import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { CARIBBEAN } from "../../../geo/views";
import { CARIBBEAN_EVENTS } from "./caribbean";
import { LAWS } from "./lanes";

const inside = ([lon, lat]: readonly [number, number]) =>
  lon > CARIBBEAN.west && lon < CARIBBEAN.east && lat > CARIBBEAN.south && lat < CARIBBEAN.north;

describe("the Caribbean atlas", () => {
  it("puts every place on the map", () => {
    expect(CARIBBEAN_EVENTS.filter((e) => !inside(e.at)).map((e) => e.id)).toEqual([]);
  });

  it("runs from the uprising of August 1791 to Haiti's independence, in order", () => {
    const days = CARIBBEAN_EVENTS.map((e) => dayNumber(e.date));
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect([CARIBBEAN_EVENTS[0]!.date, CARIBBEAN_EVENTS.at(-1)!.date]).toEqual(["1791-08-22", LAWS.haiti1804]);
  });

  it("starts with the uprising, two years before any French official proclaimed freedom", () => {
    const first = CARIBBEAN_EVENTS[0]!;
    expect(first.id).toBe("uprising");
    expect(dayNumber(LAWS.sonthonax1793) - dayNumber(first.date)).toBeGreaterThan(700);
  });

  it("agrees with the rights grid on the dates they share", () => {
    const on = (id: string) => CARIBBEAN_EVENTS.find((e) => e.id === id)!.date;
    expect(on("sonthonax")).toBe(LAWS.sonthonax1793);
    expect(on("hugues")).toBe(LAWS.hugues1794);
    expect(on("independence")).toBe(LAWS.haiti1804);
  });

  it("gives each stop its own id", () => {
    expect(new Set(CARIBBEAN_EVENTS.map((e) => e.id)).size).toBe(CARIBBEAN_EVENTS.length);
  });
});
