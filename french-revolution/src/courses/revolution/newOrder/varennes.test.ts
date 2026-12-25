import { describe, expect, it } from "vitest";
import { NORTHEAST } from "../../../geo/views";
import { km } from "../summer1789/greatFear";
import { clock } from "./route";
import { BERLINE, DROUET, END, ESCORT, MOMENTS, PLACES, STOPPED, START, berlineAt, drouetAt, escortAt, hoursLate, momentAt, trail } from "./varennes";

describe("the flight to Varennes", () => {
  it("keeps every place on the north-east map", () => {
    for (const [lon, lat] of Object.values(PLACES)) {
      expect(lon).toBeGreaterThan(NORTHEAST.west);
      expect(lon).toBeLessThan(NORTHEAST.east);
      expect(lat).toBeGreaterThan(NORTHEAST.south);
      expect(lat).toBeLessThan(NORTHEAST.north);
    }
  });

  it("moves forward in time, from the Tuileries to Varennes", () => {
    for (let i = 1; i < BERLINE.length; i++) expect(BERLINE[i]!.time).toBeGreaterThan(BERLINE[i - 1]!.time);
    expect(BERLINE[0]!.place).toBe("tuileries");
    expect(BERLINE.at(-1)!.place).toBe("varennes");
    expect(START).toBe(clock("00:30"));
    expect(END).toBe(STOPPED);
  });

  it("brings the berline to the escort's post after the hussars had gone, about five hours late", () => {
    const there = BERLINE.find((p) => p.place === ESCORT.place)!;
    expect(escortAt(there.time)).toBe("gone");
    expect(escortAt(ESCORT.expected)).toBe("waiting");
    expect(hoursLate()).toBeGreaterThanOrEqual(4);
    expect(hoursLate()).toBeLessThanOrEqual(5);
  });

  it("lets Drouet set off after the berline and reach Varennes before the carriages are stopped", () => {
    const left = BERLINE.find((p) => p.place === "sainteMenehould")!;
    expect(DROUET[0]!.time).toBeGreaterThan(left.time);
    expect(DROUET.at(-1)!.time).toBeLessThan(STOPPED);
    expect(drouetAt(clock("20:59"))).toBeNull();
    expect(drouetAt(STOPPED)).toEqual(PLACES.varennes);
  });

  it("gives Drouet the shorter way: across the forest, not round by Clermont", () => {
    const { sainteMenehould: s, clermont: c, varennes: v } = PLACES;
    expect(km(s, v)).toBeLessThan(km(s, c) + km(c, v));
    expect(km(s, v)).toBeGreaterThan(15);
    expect(km(s, v)).toBeLessThan(25);
  });

  it("leaves the family about 50 km short of Montmédy", () => {
    expect(km(PLACES.varennes, PLACES.montmedy)).toBeGreaterThan(30);
    expect(km(PLACES.varennes, PLACES.montmedy)).toBeLessThan(50);
  });

  it("draws the trail through every stop passed, ending where the berline is", () => {
    const t = clock("21:00");
    const { at, passed } = berlineAt(t);
    expect(passed.at(-1)!.place).toBe("sainteMenehould");
    expect(trail(t)).toHaveLength(passed.length + 1);
    expect(trail(t).at(-1)).toEqual(at);
    expect(at[0]).toBeGreaterThan(PLACES.sainteMenehould[0]);
    expect(at[0]).toBeLessThan(PLACES.clermont[0]);
  });

  it("narrates one moment at a time, in order", () => {
    for (let i = 1; i < MOMENTS.length; i++) expect(MOMENTS[i]!.from).toBeGreaterThan(MOMENTS[i - 1]!.from);
    expect(momentAt(START)).toBe("coach");
    expect(momentAt(clock("13:30"))).toBe("expected");
    expect(momentAt(STOPPED)).toBe("stopped");
  });
});
