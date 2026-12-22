import { describe, expect, it } from "vitest";
import { climbers, distance, HELIX, onFlight, PARTS } from "./chambord";
import { crownAfter, isBefore, kingOn, STEPS, TOWNS } from "./wars";

const step = (id: (typeof STEPS)[number]["id"]) => STEPS.find((s) => s.id === id)!;

describe("the chain of the Wars of Religion", () => {
  it("runs in date order, from Henry II's death in 1559 to Henry IV's in 1610", () => {
    STEPS.slice(1).forEach((s, i) => expect(isBefore(STEPS[i]!.day, s.day), s.id).toBe(true));
    expect(STEPS[0]!.day.y).toBe(1559);
    expect(STEPS.at(-1)!.day.y).toBe(1610);
  });

  it("shows Charles IX as king at Wassy and on Saint Bartholomew's Day", () => {
    expect(crownAfter(step("wassy")).king).toBe("charles-ix");
    expect(crownAfter(step("bartholomew")).king).toBe("charles-ix");
  });

  it("makes a Protestant Bourbon king when Henry III dies, and a Catholic one after Saint-Denis", () => {
    expect(crownAfter(step("henry-iii-killed"))).toMatchObject({ king: "henry-iv", house: "bourbon", faith: "protestant" });
    expect(crownAfter(step("conversion"))).toMatchObject({ king: "henry-iv", faith: "catholic" });
    expect(crownAfter(step("nantes"))).toMatchObject({ king: "henry-iv", faith: "catholic" });
  });

  it("leaves boys on the throne after Henry II and Henry IV die", () => {
    expect(crownAfter(step("henry-ii-dies"))).toMatchObject({ king: "francis-ii", age: 15 });
    expect(crownAfter(step("ravaillac"))).toMatchObject({ king: "louis-xiii", age: 8 });
  });

  it("knows the king between steps too", () => {
    expect(kingOn({ y: 1580, m: 1, d: 1 }).king).toBe("henry-iii");
    expect(kingOn({ y: 1589, m: 8, d: 1 }).king).toBe("henry-iii");
  });

  it("puts La Rochelle with the Protestants and Paris with the Catholics", () => {
    const side = (id: string) => TOWNS.find((t) => t.id === id)?.side;
    expect(side("la-rochelle")).toBe("protestant");
    expect(side("paris")).toBe("catholic");
  });
});

describe("Chambord's double staircase", () => {
  const samples = Array.from({ length: 2001 }, (_, i) => i / 2000);

  it("never lets the person going up meet the person coming down", () => {
    const closest = Math.min(...samples.map((t) => distance(climbers(t).up, climbers(t).down)));
    expect(closest).toBeGreaterThan(HELIX.radius / 4);
  });

  it("puts the two flights on opposite sides of the core at every height", () => {
    for (const t of samples) {
      const h = t * HELIX.height;
      const a = onFlight("a", h);
      const b = onFlight("b", h);
      expect(distance(a, b)).toBeCloseTo(2 * HELIX.radius, 9);
    }
  });

  it("brings the climber to the top and the walker to the ground", () => {
    expect(climbers(0).up.z).toBe(0);
    expect(climbers(0).down.z).toBe(HELIX.height);
    expect(climbers(1).up.z).toBe(HELIX.height);
    expect(climbers(1).down.z).toBe(0);
  });

  it("tags both Italian and French parts of the building", () => {
    const origins = new Set(PARTS.map((p) => p.origin));
    expect(origins.has("italian")).toBe(true);
    expect(origins.has("french")).toBe(true);
    expect(PARTS.find((p) => p.id === "staircase")!.origin).toBe("italian");
  });
});
