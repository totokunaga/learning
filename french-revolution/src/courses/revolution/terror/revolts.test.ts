import { describe, expect, it } from "vitest";
import france from "../../../geo/generated/france.json";
import { dayNumber } from "../../../geo/dates";
import { REVOLTS, activeOn, frontsOn, newestOn } from "./revolts";

const ids = (iso: Parameters<typeof dayNumber>[0]) => activeOn(REVOLTS, dayNumber(iso)).map((r) => r.id).sort();

describe("the fronts of 1793 and 1794", () => {
  it("has Lyon under siege, Toulon in British hands, and Marseille retaken on 1 September 1793", () => {
    const on = ids("1793-09-01");
    expect(on).toEqual(expect.arrayContaining(["lyon", "toulon-british", "vendee", "north"]));
    expect(on).not.toContain("marseille");
    expect(on).not.toContain("toulon");
  });

  it("has closed every federalist revolt by the new year", () => {
    expect(activeOn(REVOLTS, dayNumber("1794-01-01")).filter((r) => r.front === "federalist")).toEqual([]);
  });

  it("colors Toulon as federalist in early August and as foreign after 28 August", () => {
    expect(frontsOn(REVOLTS, dayNumber("1793-08-10")).get("83")).toBe("federalist");
    expect(frontsOn(REVOLTS, dayNumber("1793-09-10")).get("83")).toBe("foreign");
  });

  it("shows the newest front first", () => {
    expect(newestOn(REVOLTS, dayNumber("1793-10-20"))!.id).toBe("alsace");
    expect(newestOn(REVOLTS, dayNumber("1793-03-01"))).toBeNull();
  });

  it("names only departments the map can draw", () => {
    const codes = new Set(france.departments.map((d) => d.code));
    for (const r of REVOLTS) for (const d of r.depts) expect(codes.has(d), `${r.id} ${d}`).toBe(true);
  });

  it("ends every front after it begins", () => {
    for (const r of REVOLTS) expect(dayNumber(r.to), r.id).toBeGreaterThan(dayNumber(r.from));
  });
});
