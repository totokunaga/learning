import { describe, expect, it } from "vitest";
import { km } from "../roman-gaul/roads";
import { countAt, holderAt, mapAt } from "../roman-gaul/realms";
import { CLOVIS_EVENTS, REIGN, eventAt, seatAt } from "./clovis";
import { CAPITALS, SPLITS } from "./division";
import { MAYOR_STEPS, RUNGS, rungIndex } from "./mayors";

describe("Clovis's kingdom, 481 to 511", () => {
  it("only grows during his reign", () => {
    for (let y = REIGN.from + 1; y <= REIGN.to; y++) expect(countAt("franks", y)).toBeGreaterThanOrEqual(countAt("franks", y - 1));
    expect(countAt("franks", REIGN.from)).toBe(1);
    expect(countAt("franks", REIGN.to)).toBe(6);
  });

  it("takes Syagrius's realm in 486 and Visigothic Aquitaine in 507", () => {
    expect(holderAt("seine", 485)).toBe("syagrius");
    expect(holderAt("seine", 486)).toBe("franks");
    expect(holderAt("aquitaine", 506)).toBe("visigoths");
    expect(holderAt("aquitaine", 507)).toBe("franks");
  });

  it("leaves Burgundy, Provence, Septimania, and Brittany to others when he dies", () => {
    const m = mapAt(511);
    expect(m.burgundy).toBe("burgundians");
    expect(m.provence).toBe("ostrogoths");
    expect(m.septimania).toBe("visigoths");
    expect(m.armorica).toBe("bretons");
  });

  it("adds Burgundy and Provence under his sons", () => {
    expect(holderAt("burgundy", 534)).toBe("franks");
    expect(holderAt("provence", 536)).toBe("franks");
  });

  it("holds court at Tournai, then Soissons, then Paris", () => {
    expect(seatAt(481)).toBe("tournai");
    expect(seatAt(490)).toBe("soissons");
    expect(seatAt(510)).toBe("paris");
  });

  it("lists events in order, and gives the baptism a range of years because sources disagree", () => {
    CLOVIS_EVENTS.slice(1).forEach((e, i) => expect(e.from).toBeGreaterThanOrEqual(CLOVIS_EVENTS[i]!.from));
    expect(CLOVIS_EVENTS.find((e) => e.id === "baptism")).toMatchObject({ from: 496, to: 508 });
    expect(CLOVIS_EVENTS.filter((e) => e.from !== e.to).map((e) => e.id)).toEqual(["baptism"]);
  });

  it("shows each dated event in its year and the disputed baptism in the years between", () => {
    expect(eventAt(481).id).toBe("king");
    expect(eventAt(484).id).toBe("king");
    expect(eventAt(486).id).toBe("soissons");
    expect(eventAt(496).id).toBe("alamanni");
    expect(eventAt(500).id).toBe("baptism");
    expect(eventAt(507).id).toBe("vouille");
    expect(eventAt(508).id).toBe("consul");
    expect(eventAt(510).id).toBe("cologne");
    expect(eventAt(511).id).toBe("death");
  });
});

describe("dividing the kingdom", () => {
  it("moves forward in time", () => {
    SPLITS.slice(1).forEach((s, i) => expect(s.year).toBeGreaterThanOrEqual(SPLITS[i]!.year));
  });

  it("splits among four sons in 511 and again in 561, with the same four capitals", () => {
    const capitals = (id: string) => new Set(SPLITS.find((s) => s.id === id)!.shares.map((s) => s.capital));
    expect(SPLITS.find((s) => s.id === "split511")!.shares).toHaveLength(4);
    expect(SPLITS.find((s) => s.id === "split561")!.shares).toHaveLength(4);
    expect(capitals("split561")).toEqual(capitals("split511"));
  });

  it("comes back to a single king only in 558 and 613", () => {
    const single = SPLITS.filter((s) => s.shares.length === 1).map((s) => s.year);
    expect(single).toEqual([511, 558, 613]);
  });

  it("never gives two kings the same capital at once", () => {
    for (const s of SPLITS) expect(new Set(s.shares.map((x) => x.capital)).size).toBe(s.shares.length);
  });

  it("puts every capital within 150 km of Paris", () => {
    for (const c of Object.values(CAPITALS)) expect(km(c, CAPITALS.paris)).toBeLessThan(150);
  });
});

describe("mayors of the palace", () => {
  it("moves forward in time from 613 to 751", () => {
    expect(MAYOR_STEPS[0]!.year).toBe(613);
    expect(MAYOR_STEPS.at(-1)!.year).toBe(751);
    MAYOR_STEPS.slice(1).forEach((s, i) => expect(s.year).toBeGreaterThan(MAYOR_STEPS[i]!.year));
  });

  it("crowns the mayor only in 751, when the last Merovingian goes to a monastery", () => {
    const crowned = MAYOR_STEPS.filter((s) => s.mayor === "crown");
    expect(crowned.map((s) => s.year)).toEqual([751]);
    expect(crowned[0]!.king).toBe("monastery");
    expect(rungIndex("crown")).toBe(RUNGS.length - 1);
  });

  it("leaves the throne empty only from 737, and refills it in 743", () => {
    expect(MAYOR_STEPS.filter((s) => s.king === "none").map((s) => s.year)).toEqual([737]);
    expect(MAYOR_STEPS.find((s) => s.year === 743)!.king).toBe("throne");
  });

  it("lets the mayor step down a rung in 743, when a king is needed again", () => {
    const at = (y: number) => rungIndex(MAYOR_STEPS.find((s) => s.year === y)!.mayor);
    expect(at(743)).toBeLessThan(at(737));
    expect(at(751)).toBeGreaterThan(at(743));
  });
});
