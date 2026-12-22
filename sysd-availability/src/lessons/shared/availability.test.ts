import { describe, expect, it } from "vitest";
import { downtimeSeconds, fromRepair, nines, parallel, series, toDuration } from "./availability";
import { durationText, percentText } from "./format";

describe("availability math", () => {
  it("matches the standard downtime table per year", () => {
    expect(downtimeSeconds(0.999, "year") / 3600).toBeCloseTo(8.76, 2);
    expect(downtimeSeconds(0.9999, "year") / 60).toBeCloseTo(52.56, 2);
    expect(downtimeSeconds(0.99999, "year") / 60).toBeCloseTo(5.256, 3);
  });

  it("counts nines", () => {
    expect(nines(0.9)).toBeCloseTo(1);
    expect(nines(0.999)).toBeCloseTo(3);
    expect(nines(1)).toBe(Infinity);
  });

  it("three 99% services in a row give about 97%", () => {
    expect(series([0.99, 0.99, 0.99])).toBeCloseTo(0.970299, 6);
  });

  it("two 99% servers side by side give 99.99%", () => {
    expect(parallel([0.99, 0.99])).toBeCloseTo(0.9999, 6);
  });

  it("a server that fails every 999 hours and takes 1 hour to fix is up 99.9%", () => {
    expect(fromRepair(999, 1)).toBeCloseTo(0.999, 6);
  });

  it("formats durations and percentages a student can read", () => {
    expect(toDuration(90)).toEqual({ value: 1.5, unit: "min" });
    expect(durationText(downtimeSeconds(0.999, "year"))).toEqual({ en: "8.8 hours", ja: "8.8時間" });
    expect(durationText(downtimeSeconds(0.9, "year"))).toEqual({ en: "37 days", ja: "37日" });
    expect(durationText(0.001)).toEqual({ en: "less than 0.01 seconds", ja: "0.01秒未満" });
    expect(percentText(0.99999)).toBe("99.999%");
    expect(percentText(0.9)).toBe("90%");
    expect(percentText(0.995)).toBe("99.5%");
  });
});
