import { describe, expect, it } from "vitest";
import { SENT, SLOWEST, UNCLOCKED_GAP, clockedReadings, sendsEvery, unclockedReadings, wrong } from "./timing";

describe("a receiver with no clock", () => {
  const readings = unclockedReadings(sendsEvery(UNCLOCKED_GAP));

  it("sees in-between values when both bits change", () => {
    expect(readings.map((r) => r.value)).toEqual([1, 0, 2, 3, 2, 0, 1]);
    expect(wrong(readings)).toBe(2);
  });

  it("reads 0 on the way from 1 to 2, because the short-path bit arrives first", () => {
    const glitch = readings.find((r) => r.intended === 2 && r.value !== 2)!;
    expect(glitch.value).toBe(0);
  });
});

describe("a receiver that reads on clock ticks", () => {
  it("gets every value right when a tick is longer than the slowest path", () => {
    for (const period of [SLOWEST, 0.31, 0.33, 0.5, 0.6]) {
      const { readings } = clockedReadings(period);
      expect(readings.map((r) => r.value)).toEqual([...SENT]);
    }
  });

  it("goes wrong when the clock is faster than the slowest path", () => {
    const { readings } = clockedReadings(0.2);
    expect(wrong(readings)).toBeGreaterThan(0);
    expect(readings.find((r) => r.intended === 2)!.value).toBe(0);
  });
});
