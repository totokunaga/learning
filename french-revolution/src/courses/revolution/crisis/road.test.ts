import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { FRANCE } from "../../../geo/views";
import { ROAD_TO_1789 } from "./road";

describe("the road to 1789", () => {
  it("runs from the Notables to the opening of the Estates-General, in date order", () => {
    const days = ROAD_TO_1789.map((e) => dayNumber(e.date));
    expect([...days].sort((a, b) => a - b)).toEqual(days);
    expect(ROAD_TO_1789[0]!.date).toBe("1787-02-22");
    expect(ROAD_TO_1789.at(-1)!.date).toBe("1789-05-05");
  });

  it("puts every event inside the map of France", () => {
    for (const e of ROAD_TO_1789) {
      const [lon, lat] = e.at;
      expect(lon).toBeGreaterThan(FRANCE.west);
      expect(lon).toBeLessThan(FRANCE.east);
      expect(lat).toBeGreaterThan(FRANCE.south);
      expect(lat).toBeLessThan(FRANCE.north);
    }
  });

  it("calls the Estates-General before the Parlement rules on its form", () => {
    const at = (id: string) => dayNumber(ROAD_TO_1789.find((e) => e.id === id)!.date);
    expect(at("summons")).toBeLessThan(at("forms1614"));
    expect(at("forms1614")).toBeLessThan(at("doubling"));
  });
});
