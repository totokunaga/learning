import { describe, expect, it } from "vitest";
import { COMPARE, HDD, HDD_PARTS, SSD, SSD_PARTS, tbPer100Usd, tbRange } from "./parts";

describe("storage per dollar", () => {
  it("turns a price per gigabyte into terabytes per $100", () => {
    expect(tbPer100Usd(0.01)).toBeCloseTo(10, 9);
    expect(tbPer100Usd(0.1)).toBeCloseTo(1, 9);
  });

  it("gives the HDD more storage than the SSD even at the HDD's highest and the SSD's lowest price", () => {
    const [hddFewest] = tbRange("hdd");
    const [, ssdMost] = tbRange("ssd");
    expect(hddFewest).toBeGreaterThan(ssdMost);
  });

  it("states the ranges the bars show", () => {
    expect(COMPARE.cost.hdd.headline.en).toBe("3–10 TB for $100");
    expect(COMPARE.cost.ssd.headline.en).toBe("1–2 TB for $100");
  });
});

describe("parts", () => {
  it("names every part differently, so the student can tell them apart", () => {
    for (const [table, ids] of [
      [HDD, HDD_PARTS],
      [SSD, SSD_PARTS],
    ] as const) {
      for (const lang of ["en", "ja"] as const) {
        const names = ids.map((id) => (table as Record<string, { name: Record<"en" | "ja", string> }>)[id]!.name[lang]);
        expect(new Set(names).size).toBe(names.length);
      }
    }
  });
});
