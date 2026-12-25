import { describe, expect, it } from "vitest";
import { PARIS_VERSAILLES } from "../../../geo/views";
import { MOMENTS, SPOTS, clock, hoursFromStart, timeOfDay } from "./brumaire";

describe("the coup of Brumaire, hour by hour", () => {
  it("tells the moments in the order they happened", () => {
    const hours = MOMENTS.map(hoursFromStart);
    expect(hours).toEqual([...hours].sort((a, b) => a - b));
  });

  it("puts every place on the Paris and Versailles map", () => {
    const v = PARIS_VERSAILLES;
    for (const [lon, lat] of Object.values(SPOTS)) expect(lon > v.west && lon < v.east && lat > v.south && lat < v.north).toBe(true);
  });

  it("moves the councils out of Paris to Saint-Cloud for the second day", () => {
    expect(MOMENTS.filter((m) => m.day === 18).every((m) => m.at !== "saintCloud")).toBe(true);
    expect(MOMENTS.filter((m) => m.day === 19).every((m) => m.at === "saintCloud")).toBe(true);
  });

  it("sees the Five Hundred sit, erupt, be cleared, and return as a rump that votes", () => {
    const order = MOMENTS.map((m) => m.hall).filter((h, i, all) => h !== all[i - 1]);
    expect(order).toEqual(["closed", "sitting", "uproar", "cleared", "rump"]);
    const cleared = MOMENTS.findIndex((m) => m.hall === "cleared");
    expect(MOMENTS.findIndex((m) => m.id === "rump")).toBeGreaterThan(cleared);
  });

  it("has Lucien at Saint-Cloud through the crisis of the second day", () => {
    expect(MOMENTS.filter((m) => m.day === 19).every((m) => m.lucien === "saintCloud")).toBe(true);
  });

  it("swears the consuls in after midnight, on 11 November", () => {
    const oath = MOMENTS.at(-1)!;
    expect(clock(oath)).toEqual({ angle: 60, pm: false, nextDay: true });
    expect(timeOfDay(oath)).toBe("02:00");
    expect(timeOfDay(MOMENTS.find((m) => m.id === "orangerie")!)).toBe("16:00");
  });
});
