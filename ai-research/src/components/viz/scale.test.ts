import { describe, expect, it } from "vitest";
import { amount, finePercent, percent, plain, plural, powerOfTen, scale, ticks, twoDecimals } from "./scale";

describe("scale", () => {
  it("maps values to pixels and back, on both kinds of scale", () => {
    const y = scale([0, 10], [200, 0]);
    expect(y.to(5)).toBe(100);
    expect(y.from(100)).toBe(5);
    const x = scale([1, 1000], [0, 300], "log");
    expect(x.to(10)).toBeCloseTo(100);
    expect(x.from(200)).toBeCloseTo(100);
  });
  it("picks round ticks inside the domain", () => {
    expect(ticks([-3, 3], 6)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
    expect(ticks([0, 1], 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(ticks([1e6, 1e9], 5, "log")).toEqual([1e6, 1e7, 1e8, 1e9]);
  });
  it("writes powers and negatives with real signs", () => {
    expect(powerOfTen(1e-4)).toBe("10⁻⁴");
    expect(plain(-1.5)).toBe("−1.5");
    expect(twoDecimals(-1234.567)).toBe("−1,234.57");
  });
  it("writes shares as percents, with more detail near 0 when asked", () => {
    expect(percent(0.42)).toBe("42%");
    expect(percent(0.0423, 1)).toBe("4.2%");
    expect([0.999, 0.42, 0.0423, 0.0004, 0].map(finePercent)).toEqual(["100%", "42%", "4.2%", "<0.1%", "0%"]);
  });
  it("writes amounts with one decimal, and large ones whole with commas", () => {
    expect([1.66, 45.31, 124097.2].map(amount)).toEqual(["1.7", "45.3", "124,097"]);
  });
  it("picks the English noun for a count", () => {
    expect([0, 1, 2].map((n) => `${n} ${plural(n, "word")}`)).toEqual(["0 words", "1 word", "2 words"]);
    expect([1, 3].map((n) => plural(n, "pass", "passes"))).toEqual(["pass", "passes"]);
  });
});
