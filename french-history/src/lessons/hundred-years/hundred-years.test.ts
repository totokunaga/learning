import { describe, expect, it } from "vitest";
import { inside } from "../medieval-map/geometry";
import { REGIONS, REGION_IDS } from "../medieval-map/regions";
import { JOURNEY, legKm, totalKm } from "./journey";
import { degree, heir, kinPath, PEOPLE, standing } from "./succession";
import { BATTLES, battlesBy, before, holderAt, SNAPSHOTS, tally, type Snapshot } from "./war";

const year = (y: number) => SNAPSHOTS.find((s) => s.when[0] === y)!;
const holderOfCity = (s: Snapshot, at: readonly [number, number]) =>
  holderAt(s, REGION_IDS.find((id) => inside(at, REGIONS[id].ring))!);

const PARIS = [2.35, 48.86] as const;
const ORLEANS = [1.9, 47.9] as const;
const BORDEAUX = [-0.58, 44.84] as const;
const ROUEN = [1.1, 49.44] as const;
const CALAIS = [1.86, 50.95] as const;
const BOURGES = [2.4, 47.08] as const;
const DIJON = [5.04, 47.32] as const;

describe("who should be king in 1328", () => {
  it("crowns Philip of Valois when the crown passes only through men", () => {
    expect(heir("male-line")).toBe("philip6");
    expect(standing("male-line").edward3).toBe("through-woman");
  });

  it("crowns Edward III when a mother can pass the claim to her son, because a nephew is nearer than a cousin", () => {
    expect(heir("through-mother")).toBe("edward3");
    expect(degree("edward3")).toBe(3);
    expect(degree("philip6")).toBe(4);
    expect(standing("through-mother").philip6).toBe("farther");
  });

  it("never crowns a woman, and counts the kings who died before 1328 out", () => {
    for (const rule of ["male-line", "through-mother"] as const) {
      const s = standing(rule);
      expect(s.joan).toBe("woman");
      expect(s.isabella).toBe("woman");
      expect(s.charles4).toBe("last-king");
      for (const king of ["philip3", "philip4", "louis10", "philip5", "charlesValois"] as const) expect(s[king]).toBe("dead");
    }
  });

  it("traces Edward's claim through his mother and Philip's through his father", () => {
    expect(kinPath("edward3")).toEqual(["charles4", "philip4", "isabella", "edward3"]);
    expect(kinPath("philip6")).toEqual(["charles4", "philip4", "philip3", "charlesValois", "philip6"]);
  });

  it("lists every parent before their children", () => {
    PEOPLE.forEach((p, i) => {
      if (p.parent) expect(PEOPLE.findIndex((q) => q.id === p.parent)).toBeLessThan(i);
    });
  });
});

describe("who holds France", () => {
  it("shows the snapshots in date order", () => {
    SNAPSHOTS.slice(1).forEach((s, i) => expect(before(SNAPSHOTS[i]!.when, s.when)).toBe(true));
  });

  it("keeps Orléans and Bourges French in every snapshot", () => {
    for (const s of SNAPSHOTS) {
      expect(holderOfCity(s, ORLEANS)).toBe("france");
      expect(holderOfCity(s, BOURGES)).toBe("france");
    }
  });

  it("gives Paris and Rouen to England in 1429, and back to France by 1453", () => {
    expect(holderOfCity(year(1429), PARIS)).toBe("england");
    expect(holderOfCity(year(1429), ROUEN)).toBe("england");
    expect(holderOfCity(year(1453), PARIS)).toBe("france");
    expect(holderOfCity(year(1453), ROUEN)).toBe("france");
  });

  it("keeps Bordeaux English until 1453 and Calais English from 1360", () => {
    for (const s of SNAPSHOTS) expect(holderOfCity(s, BORDEAUX)).toBe(s.when[0] < 1453 ? "england" : "france");
    expect(holderOfCity(year(1337), CALAIS)).toBe("france");
    for (const y of [1360, 1380, 1429, 1453]) expect(holderOfCity(year(y), CALAIS)).toBe("england");
  });

  it("shows England at its largest after Brétigny and in 1429, and smallest in 1453", () => {
    const england = SNAPSHOTS.map((s) => tally(s).england);
    expect(england).toEqual([2, 5, 2, 6, 1]);
  });

  it("puts Dijon under the dukes of Burgundy from 1380", () => {
    expect(SNAPSHOTS.map((s) => holderOfCity(s, DIJON))).toEqual(["france", "france", "burgundy", "burgundy", "burgundy"]);
  });

  it("adds battles to the map only once they have happened", () => {
    expect(battlesBy(year(1337))).toEqual([]);
    expect(battlesBy(year(1360)).map((b) => b.id)).toEqual(["crecy", "poitiers"]);
    expect(battlesBy(year(1429)).map((b) => b.id)).toEqual(["crecy", "poitiers", "agincourt"]);
    expect(battlesBy(year(1453))).toEqual(BATTLES);
  });

  it("has England winning with longbows early and France winning with cannon at the end", () => {
    expect(BATTLES.filter((b) => b.weapon === "longbow").every((b) => b.winner === "england")).toBe(true);
    expect(BATTLES.filter((b) => b.weapon === "cannon").map((b) => b.id)).toEqual(["formigny", "castillon"]);
    BATTLES.slice(1).forEach((b, i) => expect(before(BATTLES[i]!.when, b.when)).toBe(true));
  });
});

describe("Joan of Arc's journey", () => {
  it("runs in date order from Domrémy to Rouen", () => {
    JOURNEY.slice(1).forEach((s, i) => expect(before(JOURNEY[i]!.when, s.when)).toBe(true));
    expect(JOURNEY[0]!.id).toBe("domremy");
    expect(JOURNEY.at(-1)!.id).toBe("rouen");
  });

  it("reaches Orléans in May 1429 and Reims in July 1429", () => {
    expect(JOURNEY.find((s) => s.id === "orleans")!.when).toEqual([1429, 5]);
    expect(JOURNEY.find((s) => s.id === "reims")!.when).toEqual([1429, 7]);
  });

  it("measures about 450 km in a straight line from Vaucouleurs to Chinon", () => {
    const chinon = JOURNEY.findIndex((s) => s.id === "chinon");
    expect(legKm(chinon)).toBeGreaterThan(420);
    expect(legKm(chinon)).toBeLessThan(480);
  });

  it("grows the running total at every stop, to about 1,250 km in straight lines", () => {
    expect(totalKm(0)).toBe(0);
    JOURNEY.slice(1).forEach((_, i) => expect(totalKm(i + 1)).toBeGreaterThan(totalKm(i)));
    expect(totalKm(JOURNEY.length - 1)).toBeGreaterThan(1200);
    expect(totalKm(JOURNEY.length - 1)).toBeLessThan(1300);
  });
});
