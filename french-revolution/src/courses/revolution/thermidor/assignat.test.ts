import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { MARKERS, QUOTES, lostBetween, paperPerCoin, quoteAt } from "./assignat";

describe("the assignat's value in coin", () => {
  it("lists months in order, each worth more than nothing and at most its face value", () => {
    const days = QUOTES.map((q) => dayNumber(q.month));
    expect(days).toEqual([...days].sort((a, b) => a - b));
    for (const q of QUOTES) expect(q.value > 0 && q.value <= 100).toBe(true);
  });

  it("rose while the Maximum and the Terror held it up, from 22 in August 1793 to 48 in December", () => {
    expect(quoteAt("1793-08-31")?.value).toBe(22);
    expect(quoteAt("1793-12-31")?.value).toBe(48);
  });

  it("never rose again after 9 Thermidor", () => {
    const after = QUOTES.filter((q) => dayNumber(q.month) >= dayNumber("1794-07-01")).map((q) => q.value);
    expect(after).toEqual([...after].sort((a, b) => b - a));
  });

  it("lost almost all of what was left between Thermidor and November 1795", () => {
    const thermidor = quoteAt("1794-07-27")!;
    const late1795 = quoteAt("1795-11-30")!;
    expect(thermidor.value).toBe(34);
    expect(lostBetween(thermidor, late1795)).toBeGreaterThan(0.97);
    expect(paperPerCoin(late1795)).toBe(125);
  });

  it("had more paper in circulation at every later quote that gives a figure", () => {
    const notes = QUOTES.flatMap((q) => (q.notes === undefined ? [] : [q.notes]));
    expect(notes).toEqual([...notes].sort((a, b) => a - b));
  });

  it("has no quote before the first month, and marks every event inside the chart's span", () => {
    expect(quoteAt("1790-04-17")).toBeNull();
    const [first, last] = [dayNumber(QUOTES[0]!.month), dayNumber(QUOTES.at(-1)!.month)];
    for (const m of MARKERS) expect(dayNumber(m.date) > first && dayNumber(m.date) < last).toBe(true);
  });
});
