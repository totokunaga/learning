import { describe, expect, it } from "vitest";
import { clockText, hands, inOrder, labelBox, minutesBetween, overlaps, type Clock } from "./day";
import { PARIS } from "../../../geo/views";
import { THERMIDOR, THERMIDOR_LANDMARKS } from "../terror/thermidor";
import { TEN_AUGUST, TEN_AUGUST_LANDMARKS } from "../war/tenAugust";

const at = (date: Clock["date"], hh: number, mm = 0): Clock => ({ date, hh, mm });

describe("the clock", () => {
  it("points the hands at the time of the first step", () => {
    expect(hands(at("1794-07-27", 12, 30), at("1794-07-27", 12, 30))).toEqual({ hour: 15, minute: 180 });
    expect(hands(at("1794-07-27", 17), at("1794-07-27", 17))).toEqual({ hour: 150, minute: 0 });
  });

  it("turns the hands forward through midnight instead of back", () => {
    const start = at("1794-07-27", 22);
    const after = hands(start, at("1794-07-28", 2, 30));
    expect(after.hour).toBe(300 + 4.5 * 30);
    expect(after.minute).toBe(4.5 * 360);
    expect(after.hour % 360).toBe((2.5 * 30) % 360);
  });

  it("counts minutes across days", () => {
    expect(minutesBetween(at("1792-08-10", 23, 0), at("1792-08-13", 1, 0))).toBe(2 * 1440 + 120);
  });

  it("writes times on a 24-hour clock", () => {
    expect(clockText(at("1794-07-27", 2, 5))).toBe("2:05");
    expect(clockText(at("1794-07-27", 17, 0))).toBe("17:00");
  });
});

describe("the days told hour by hour", () => {
  it("runs 10 August forward in time", () => {
    expect(inOrder(TEN_AUGUST)).toBe(true);
  });

  it("runs 9 Thermidor forward in time, from noon to the next evening", () => {
    expect(inOrder(THERMIDOR)).toBe(true);
    expect(THERMIDOR[0]!.at.date).toBe("1794-07-27");
    expect(THERMIDOR.at(-1)!.at.date).toBe("1794-07-28");
  });

  it("keeps every place and arrow inside the map of Paris", () => {
    const inside = ([lon, lat]: readonly [number, number]) => lon > PARIS.west && lon < PARIS.east && lat > PARIS.south && lat < PARIS.north;
    for (const hours of [TEN_AUGUST, THERMIDOR]) {
      for (const h of hours) {
        expect(inside(h.where)).toBe(true);
        for (const m of h.moves) expect(inside(m.from) && inside(m.to)).toBe(true);
      }
    }
    for (const l of [...TEN_AUGUST_LANDMARKS, ...THERMIDOR_LANDMARKS]) expect(inside(l.at)).toBe(true);
  });

  it("notices a step out of order", () => {
    expect(inOrder([TEN_AUGUST[1]!, TEN_AUGUST[0]!])).toBe(false);
  });
});

describe("label boxes", () => {
  it("measures Japanese wider than the same number of Latin letters", () => {
    expect(labelBox("パリ市庁舎", 10, 0, 0, "middle").w).toBeGreaterThan(labelBox("Paris", 10, 0, 0, "middle").w);
  });

  it("finds a clash between labels on the same line, and none between labels far apart", () => {
    const a = labelBox("The Convention, in the Tuileries", 13, 100, 50, "middle");
    expect(overlaps(a, labelBox("Place de la Révolution", 10.5, 80, 52, "end"))).toBe(true);
    expect(overlaps(a, labelBox("Mairie", 10.5, 140, 90, "middle"))).toBe(false);
  });
});
