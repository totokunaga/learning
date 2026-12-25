import { describe, expect, it } from "vitest";
import { formatRepublican } from "../../../geo/dates";
import { FAMOUS, MONTH_MEANINGS, dial } from "./calendar";

describe("the Republican calendar dial", () => {
  it("starts Year I on 22 September 1792, a primidi in autumn", () => {
    expect(dial("1792-09-22")).toMatchObject({ rep: { year: 1, month: 1, day: 1 }, dayOfYear: 0, decadeDay: 1, season: "autumn" });
  });

  it("makes the tenth, twentieth, and thirtieth of a month a décadi", () => {
    expect(dial("1792-10-01")!.decadeDay).toBe(10);
    expect(dial("1792-10-11")!.decadeDay).toBe(10);
    expect(dial("1792-10-21")!.decadeDay).toBe(10);
    expect(dial("1792-10-22")!.decadeDay).toBe(1);
  });

  it("dates the king's execution to 2 Pluviôse Year I, a Monday in the old calendar", () => {
    const d = dial("1793-01-21")!;
    expect(formatRepublican(d.rep, "en")).toBe("2 Pluviôse Year I");
    expect(d.season).toBe("winter");
    expect(d.weekday).toBe(1);
  });

  it("puts 9 Thermidor Year II on 27 July 1794, in summer", () => {
    const d = dial("1794-07-27")!;
    expect(formatRepublican(d.rep, "en")).toBe("9 Thermidor Year II");
    expect(d.season).toBe("summer");
  });

  it("gives complementary days no place in a décade", () => {
    const d = dial("1793-09-17")!;
    expect(d.rep.month).toBe(13);
    expect(d.decadeDay).toBeNull();
  });

  it("gives Year III a sixth complementary day and Year II only five", () => {
    expect(dial("1795-01-01")!.yearLength).toBe(366);
    expect(dial("1794-01-01")!.yearLength).toBe(365);
  });

  it("has no date before the Republic or after 1805", () => {
    expect(dial("1792-09-21")).toBeNull();
    expect(dial("1806-01-01")).toBeNull();
  });

  it("names twelve months and converts every famous date", () => {
    expect(MONTH_MEANINGS).toHaveLength(12);
    for (const f of FAMOUS) expect(dial(f.date), f.date).not.toBeNull();
  });
});
