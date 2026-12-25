import { describe, expect, it } from "vitest";
import { dayNumber, formatDate, formatRepublican, formatShort, toRepublican, type IsoDate } from "./dates";

describe("formatDate", () => {
  it("writes the day first in English and year-month-day in Japanese", () => {
    expect(formatDate("1789-07-14", "en")).toBe("14 July 1789");
    expect(formatDate("1789-07-14", "ja")).toBe("1789年7月14日");
    expect(formatShort("1792-08-10", "month", "en")).toBe("Aug 1792");
    expect(formatShort("1792-08-10", "month", "ja")).toBe("1792年8月");
    expect(formatShort("1792-08-10", "day", "en")).toBe("10 Aug");
    expect(formatShort("1792-08-10", "day", "ja")).toBe("8月10日");
  });

  it("rejects a day that does not exist", () => {
    expect(() => dayNumber("1793-02-30" as IsoDate)).toThrow();
    expect(() => formatDate("1789-7-14" as IsoDate, "en")).toThrow();
  });
});

describe("toRepublican", () => {
  const cases: [IsoDate, { year: number; month: number; day: number }][] = [
    ["1792-09-22", { year: 1, month: 1, day: 1 }],
    ["1794-02-04", { year: 2, month: 5, day: 16 }], // 16 Pluviôse II, slavery abolished
    ["1794-06-10", { year: 2, month: 9, day: 22 }], // 22 Prairial II, law of the Great Terror
    ["1794-07-27", { year: 2, month: 11, day: 9 }], // 9 Thermidor II, Robespierre falls
    ["1795-10-05", { year: 4, month: 1, day: 13 }], // 13 Vendémiaire IV, the royalist rising
    ["1799-11-09", { year: 8, month: 2, day: 18 }], // 18 Brumaire VIII, Bonaparte's coup
    ["1805-12-31", { year: 14, month: 4, day: 10 }], // 10 Nivôse XIV, the calendar's last day
  ];
  it.each(cases)("%s", (iso, want) => expect(toRepublican(iso)).toEqual(want));

  it("counts the sixth complementary day of Year III and starts Year IV a day later", () => {
    expect(toRepublican("1795-09-22")).toEqual({ year: 3, month: 13, day: 6 });
    expect(toRepublican("1795-09-23")).toEqual({ year: 4, month: 1, day: 1 });
    expect(toRepublican("1793-09-21")).toEqual({ year: 1, month: 13, day: 5 });
  });

  it("has no Republican date outside 22 September 1792 to 31 December 1805", () => {
    expect(toRepublican("1792-09-21")).toBeNull();
    expect(toRepublican("1806-01-01")).toBeNull();
  });

  it("writes the date the way each language does", () => {
    const thermidor = toRepublican("1794-07-27")!;
    expect(formatRepublican(thermidor, "en")).toBe("9 Thermidor Year II");
    expect(formatRepublican(thermidor, "ja")).toBe("共和暦2年テルミドール9日");
    expect(formatRepublican(toRepublican("1799-11-09")!, "en")).toBe("18 Brumaire Year VIII");
  });
});
