import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { ARMIES, CAMPAIGN, CAMPAIGN_EVENTS, PLACES, armyOn, kmBetween, latestEvent } from "./campaign";

const army = (id: string) => ARMIES.find((a) => a.id === id)!;
const on = (iso: Parameters<typeof dayNumber>[0]) => dayNumber(iso);

describe("the armies of 1792", () => {
  it("puts the allied army in Longwy and Verdun on the days they surrendered", () => {
    expect(armyOn(army("allies"), on("1792-08-23"))!.at).toEqual(PLACES.longwy);
    expect(armyOn(army("allies"), on("1792-09-02"))!.at).toEqual(PLACES.verdun);
  });

  it("moves an army between stops, and grows its trail as it goes", () => {
    const mid = armyOn(army("allies"), on("1792-08-21"))!;
    const [a, b] = [PLACES.redange, PLACES.longwy];
    expect(mid.at[0]).toBeGreaterThan(Math.min(a[0], b[0]));
    expect(mid.at[0]).toBeLessThan(Math.max(a[0], b[0]));
    expect(armyOn(army("allies"), on("1792-09-20"))!.trail.length).toBeGreaterThan(mid.trail.length);
  });

  it("keeps the French armies off the map before they march", () => {
    expect(armyOn(army("dumouriez"), on("1792-08-15"))).toBeNull();
    expect(armyOn(army("kellermann"), on("1792-09-01"))).toBeNull();
  });

  it("brings Kellermann within a few kilometres of Dumouriez by the battle", () => {
    const day = on("1792-09-20");
    const gap = kmBetween(armyOn(army("kellermann"), day)!.at, armyOn(army("dumouriez"), day)!.at);
    expect(gap).toBeLessThan(15);
  });

  it("puts the Prussians closer to Paris than the French at Valmy", () => {
    const day = on("1792-09-20");
    const prussians = kmBetween(armyOn(army("allies"), day)!.at, PLACES.paris);
    const french = kmBetween(armyOn(army("kellermann"), day)!.at, PLACES.paris);
    expect(prussians).toBeLessThan(french);
  });

  it("starts every army's march inside the stage's days", () => {
    for (const a of ARMIES) {
      expect(dayNumber(a.stops[0]!.date)).toBeGreaterThanOrEqual(dayNumber(CAMPAIGN.from));
      expect(dayNumber(a.stops.at(-1)!.date)).toBeLessThanOrEqual(dayNumber(CAMPAIGN.to));
    }
  });
});

describe("kmBetween", () => {
  it("measures Paris to Verdun at about 225 km", () => {
    expect(kmBetween(PLACES.paris, PLACES.verdun)).toBeGreaterThan(215);
    expect(kmBetween(PLACES.paris, PLACES.verdun)).toBeLessThan(235);
  });
});

describe("the events", () => {
  it("are in date order", () => {
    const days = CAMPAIGN_EVENTS.map((e) => dayNumber(e.date));
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });

  it("shows the massacres in Paris, not the fall of Verdun, at the end of 2 September", () => {
    expect(CAMPAIGN_EVENTS[latestEvent(CAMPAIGN_EVENTS, on("1792-09-02"))]!.id).toBe("massacres");
  });

  it("shows nothing before the first event and Valmy on its day", () => {
    expect(latestEvent(CAMPAIGN_EVENTS, on("1792-07-24"))).toBe(-1);
    expect(CAMPAIGN_EVENTS[latestEvent(CAMPAIGN_EVENTS, on("1792-09-20"))]!.id).toBe("valmy");
  });
});
