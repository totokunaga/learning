import { describe, expect, it } from "vitest";
import { dayWith, outcomes, servedShare, toggle, upHours, uptime, visits, VISITS_PER_HOUR } from "./day";
import { goodShare, judge, LIMITS, RESPONSES, tally } from "./latency";

const shoppers = visits(VISITS_PER_HOUR);

describe("a day of the shop website", () => {
  it("has 221 shoppers, each arriving inside the hour they belong to", () => {
    expect(shoppers).toHaveLength(221);
    let i = 0;
    VISITS_PER_HOUR.forEach((n, h) => {
      for (let k = 0; k < n; k++) expect(Math.floor(shoppers[i++]!.at)).toBe(h);
    });
  });

  it("matches the quiz: 23 of 24 hours up is about 95.8%", () => {
    const day = dayWith([3]);
    expect(upHours(day)).toBe(23);
    expect(uptime(day)).toBeCloseTo(0.958, 3);
  });

  it("turns away 21 times as many shoppers when the hour down is 8 pm instead of 3 am", () => {
    const night = outcomes(dayWith([3]), shoppers);
    const evening = outcomes(dayWith([20]), shoppers);
    expect(uptime(dayWith([3]))).toBe(uptime(dayWith([20])));
    expect(night.filter((o) => !o.served)).toHaveLength(1);
    expect(evening.filter((o) => !o.served)).toHaveLength(21);
    expect(servedShare(night)).toBeCloseTo(220 / 221, 6);
    expect(servedShare(evening)).toBeCloseTo(200 / 221, 6);
  });

  it("serves a shopper only during an up hour", () => {
    const day = dayWith([0, 12]);
    for (const o of outcomes(day, shoppers)) expect(o.served).toBe(day[Math.floor(o.visit.at)] === "up");
  });

  it("clicking an hour twice puts it back", () => {
    const day = dayWith([3]);
    expect(toggle(day, 20)).toEqual(dayWith([3, 20]));
    expect(toggle(toggle(day, 20), 20)).toEqual(day);
  });
});

describe("slow counts as down", () => {
  it("has 40 responses, two of them errors", () => {
    expect(RESPONSES).toHaveLength(40);
    expect(tally(RESPONSES, Infinity)).toEqual({ good: 38, slow: 0, error: 2 });
  });

  it("errors never count as good, however generous the limit", () => {
    for (const limit of LIMITS) expect(judge({ kind: "error" }, limit)).toBe("error");
  });

  it("a stricter limit can only lower the share of good responses", () => {
    const shares = LIMITS.map((l) => goodShare(RESPONSES, l));
    for (let i = 1; i < shares.length; i++) expect(shares[i]!).toBeGreaterThanOrEqual(shares[i - 1]!);
  });

  it("the same minute is 95% up with no limit and 75% up with a 300 ms limit", () => {
    expect(goodShare(RESPONSES, Infinity)).toBe(0.95);
    expect(tally(RESPONSES, 300)).toEqual({ good: 30, slow: 8, error: 2 });
    expect(goodShare(RESPONSES, 300)).toBe(0.75);
  });
});
