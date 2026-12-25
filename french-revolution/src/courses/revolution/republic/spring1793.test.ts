import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { FRANCE } from "../../../geo/views";
import { SPRING_1793 } from "./spring1793";

describe("spring 1793", () => {
  it("runs in date order from the execution to the purge", () => {
    const days = SPRING_1793.map((e) => dayNumber(e.date));
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect(SPRING_1793[0]!.date).toBe("1793-01-21");
    expect(SPRING_1793.at(-1)!.date).toBe("1793-06-02");
  });

  it("puts every event inside the map of France", () => {
    for (const e of SPRING_1793) {
      const [lon, lat] = e.at;
      expect(lon).toBeGreaterThan(FRANCE.west);
      expect(lon).toBeLessThan(FRANCE.east);
      expect(lat).toBeGreaterThan(FRANCE.south);
      expect(lat).toBeLessThan(FRANCE.north);
    }
  });
});
