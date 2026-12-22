import { describe, expect, it } from "vitest";
import { gainsAt, isFrench, REGIONS, STEPS, yearsAtWar } from "./borders";
import { CHECKPOINTS, holderAt, powersOf, TRANSFERS } from "./power";
import { crowdAt, DAY, dotsAt, GROUP_SIZE, hm, momentAt } from "./versailles";

describe("who holds power", () => {
  it("lists checkpoints and transfers in date order", () => {
    CHECKPOINTS.slice(1).forEach((c, i) => expect(c.year).toBeGreaterThan(CHECKPOINTS[i]!.year));
    TRANSFERS.slice(1).forEach((t, i) => expect(t.year).toBeGreaterThanOrEqual(TRANSFERS[i]!.year));
  });

  it("takes the Huguenots' fortresses after La Rochelle, in 1629", () => {
    expect(holderAt("fortresses", 1628)).toBe("huguenots");
    expect(holderAt("fortresses", 1629)).toBe("crown");
  });

  it("loses the provinces to the nobles during the Fronde and wins them back", () => {
    expect(holderAt("provinces", 1640)).toBe("crown");
    expect(holderAt("provinces", 1648)).toBe("nobles");
    expect(holderAt("provinces", 1653)).toBe("crown");
  });

  it("leaves the crown fewer powers in 1648 than in 1635", () => {
    expect(powersOf("crown", 1648).length).toBeLessThan(powersOf("crown", 1635).length);
  });

  it("gives the crown every power from 1673 until Louis XIV dies", () => {
    for (const year of [1673, 1690, 1714]) expect(powersOf("crown", year)).toHaveLength(4);
  });

  it("hands the Parlement its right back in 1715", () => {
    expect(holderAt("laws", 1672)).toBe("parlement");
    expect(holderAt("laws", 1673)).toBe("crown");
    expect(holderAt("laws", 1715)).toBe("parlement");
  });
});

describe("a day at Versailles", () => {
  it("runs in time order from the lever to the coucher", () => {
    DAY.slice(1).forEach((m, i) => expect(m.at).toBeGreaterThan(DAY[i]!.at));
    expect(DAY[0]!.id).toBe("petit-lever");
    expect(DAY.at(-1)!.id).toBe("coucher");
  });

  it("picks the moment that has started", () => {
    expect(momentAt(hm(7)).id).toBe("petit-lever");
    expect(momentAt(hm(8, 20)).id).toBe("entrees");
    expect(momentAt(hm(11, 30)).id).toBe("council");
    expect(momentAt(hm(23, 30)).id).toBe("coucher");
  });

  it("lets more people near the king at each stage of the lever", () => {
    const people = (t: number) => {
      const c = crowdAt(momentAt(t));
      return c[1] + c[2] + c[3];
    };
    expect(people(hm(8, 15))).toBeGreaterThan(people(hm(8)));
    expect(people(hm(8, 30))).toBeGreaterThan(people(hm(8, 15)));
  });

  it("keeps courtiers and the royal family out of the council", () => {
    const council = momentAt(hm(11));
    expect(Object.keys(council.near)).toEqual(["ministers"]);
    const near = dotsAt(council).filter((d) => d.present);
    expect(new Set(near.map((d) => d.group))).toEqual(new Set(["ministers"]));
  });

  it("brings one courtier to the king's side at the coucher to hold the candle", () => {
    const coucher = dotsAt(momentAt(hm(23)));
    const candle = coucher.filter((d) => d.candle);
    expect(candle).toHaveLength(1);
    expect(candle[0]!.group).toBe("courtiers");
    expect(crowdAt(momentAt(hm(23)))[1]).toBe(GROUP_SIZE.household + 1);
  });

  it("never stacks two people on the same spot", () => {
    for (const m of DAY) {
      const here = dotsAt(m).filter((d) => d.present);
      for (const [i, a] of here.entries()) {
        for (const b of here.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(9);
      }
    }
  });

  it("keeps the space above the king clear for the ring labels", () => {
    for (const m of DAY) {
      for (const d of dotsAt(m).filter((d) => d.present)) {
        const deg = (Math.atan2(d.y, d.x) * 180) / Math.PI;
        expect(deg > -110 && deg < -70).toBe(false);
      }
    }
  });
});

describe("Louis XIV's borders", () => {
  const region = (id: string) => REGIONS.find((r) => r.id === id)!;

  it("adds Franche-Comté at Nijmegen in 1678", () => {
    expect(isFrench(region("franche-comte"), 1677)).toBe(false);
    expect(isFrench(region("franche-comte"), 1678)).toBe(true);
    expect(gainsAt(1678).map((r) => r.id)).toEqual(["franche-comte"]);
  });

  it("gains Roussillon and Artois from Spain in 1659", () => {
    expect(gainsAt(1659).map((r) => r.id).sort()).toEqual(["artois", "roussillon"]);
  });

  it("leaves Lorraine, Savoy, Nice, Corsica, and Avignon outside France when Louis dies", () => {
    const outside = REGIONS.filter((r) => !isFrench(r, 1715)).map((r) => r.id).sort();
    expect(outside).toEqual(["avignon", "corsica", "lorraine", "nice", "savoy"]);
  });

  it("has a map step for every region gained while Louis XIV reigned", () => {
    const stepYears = new Set(STEPS.map((s) => s.year));
    for (const r of REGIONS.filter((r) => r.joined >= 1643 && r.joined <= 1715)) expect(stepYears.has(r.joined), r.id).toBe(true);
    STEPS.slice(1).forEach((s, i) => expect(s.year).toBeGreaterThan(STEPS[i]!.year));
  });

  it("counts 30 years of war in the 54 years of his personal rule", () => {
    expect(yearsAtWar(1661, 1715)).toBe(30);
  });
});
