import { describe, expect, it } from "vitest";
import { REGION_IDS } from "../medieval-map/regions";
import { holderIn, shares, snapshotAt, SNAPSHOTS } from "./domain";
import { GLASS_MAX, GLASS_MIN, lean, maxGlass, stands, type Arch } from "./gothic";
import { bondsOf, BONDS, FLOWS, HOMAGE, PEOPLE, type PersonId } from "./bonds";

describe("lords and vassals", () => {
  it("has a vassal owe loyalty, military service, and advice, and get a fief and protection", () => {
    expect(FLOWS.vassalage.up).toEqual(["loyalty", "service", "counsel"]);
    expect(FLOWS.vassalage.down).toEqual(expect.arrayContaining(["fief", "protection"]));
  });

  it("never makes peasants vassals or asks them for military service", () => {
    const { lords, men } = bondsOf("peasants");
    expect(lords.length).toBeGreaterThan(0);
    expect(lords.every((b) => b.kind === "peasants")).toBe(true);
    expect(men).toEqual([]);
    expect(FLOWS.peasants.up).not.toContain("service");
  });

  it("gives the king no lord and the knight two", () => {
    expect(bondsOf("king").lords).toEqual([]);
    expect(bondsOf("knight").lords.map((b) => b.lord).sort()).toEqual(["bishop", "castellan"]);
  });

  it("connects everyone, and only people the diagram draws", () => {
    const ids = Object.keys(PEOPLE) as PersonId[];
    for (const id of ids) expect(BONDS.some((b) => b.lord === id || b.man === id), id).toBe(true);
    for (const b of BONDS) expect(ids).toEqual(expect.arrayContaining([b.lord, b.man]));
  });

  it("runs the homage ceremony in order: kneel, hands, oath, investiture", () => {
    expect(HOMAGE.map((s) => s.id)).toEqual(["kneel", "hands", "oath", "investiture"]);
  });
});

describe("the royal domain", () => {
  const at = (year: number) => SNAPSHOTS.find((s) => s.year === year)!;

  it("keeps snapshots in date order from 987 to 1328", () => {
    const years = SNAPSHOTS.map((s) => s.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(years[0]).toBe(987);
    expect(years.at(-1)).toBe(1328);
  });

  it("starts with the king holding only the lands around Paris and Orléans", () => {
    const royal = REGION_IDS.filter((id) => holderIn(at(987), id) === "king");
    expect(royal.sort()).toEqual(["orleans", "paris"]);
  });

  it("moves Normandy from the king of England to the king between 1180 and 1214", () => {
    expect(holderIn(snapshotAt(1203), "normandy")).toBe("england");
    expect(holderIn(snapshotAt(1214), "normandy")).toBe("king");
  });

  it("loses Aquitaine with Eleanor: royal in 1137, English in 1180", () => {
    for (const id of ["poitou", "gascony"] as const) {
      expect(holderIn(at(1137), id)).toBe("king");
      expect(holderIn(at(1180), id)).toBe("england");
    }
  });

  it("shows the king of England holding more of France than the king in 1180", () => {
    const s = shares(at(1180));
    expect(s.england).toBeGreaterThan(2 * s.king);
  });

  it("shows the king holding most of the kingdom by 1328, with Gascony still English", () => {
    expect(shares(at(1328)).king).toBeGreaterThan(0.5);
    expect(holderIn(at(1328), "gascony")).toBe("england");
    for (const id of ["flanders", "brittany", "burgundy"] as const) expect(holderIn(at(1328), id)).toBe("lord");
  });

  it("grows the royal share at every step except the loss of Aquitaine in 1152", () => {
    const king = SNAPSHOTS.map((s) => shares(s).king);
    king.slice(1).forEach((v, i) => {
      if (SNAPSHOTS[i + 1]!.year === 1180) expect(v).toBeLessThan(king[i]!);
      else expect(v).toBeGreaterThan(king[i]!);
    });
  });

  it("adds shares to 1", () => {
    for (const s of SNAPSHOTS) {
      const { king, england, lord } = shares(s);
      expect(king + england + lord).toBeCloseTo(1, 9);
    }
  });
});

describe("the toy Gothic wall", () => {
  const ARCHES: readonly Arch[] = ["round", "pointed"];
  const GLASS = Array.from({ length: 16 }, (_, i) => GLASS_MIN + i * 0.05);

  it("lets a round-arched wall with no buttresses hold only small windows", () => {
    expect(stands({ glass: 0.2, arch: "round", flying: false })).toBe(true);
    expect(stands({ glass: 0.4, arch: "round", flying: false })).toBe(false);
  });

  it("allows more glass with a pointed arch, and more again with flying buttresses", () => {
    expect(maxGlass("pointed", false)).toBeGreaterThan(maxGlass("round", false));
    expect(maxGlass("pointed", true)).toBeGreaterThan(maxGlass("pointed", false));
    expect(maxGlass("round", true)).toBeGreaterThan(maxGlass("round", false));
  });

  it("holds a wall that is mostly glass only with both a pointed arch and flying buttresses", () => {
    expect(stands({ glass: GLASS_MAX, arch: "pointed", flying: true })).toBe(true);
    expect(stands({ glass: GLASS_MAX, arch: "pointed", flying: false })).toBe(false);
    expect(stands({ glass: GLASS_MAX, arch: "round", flying: true })).toBe(false);
  });

  it("never makes a wall steadier by adding glass", () => {
    for (const arch of ARCHES)
      for (const flying of [false, true]) {
        const leans = GLASS.map((glass) => lean({ glass, arch, flying }));
        leans.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(leans[i]!));
      }
  });

  it("draws a standing wall upright and a falling one tipped", () => {
    expect(lean({ glass: 0.2, arch: "round", flying: false })).toBe(0);
    expect(lean({ glass: 0.6, arch: "round", flying: false })).toBeGreaterThan(0);
  });
});
