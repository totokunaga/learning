import { describe, expect, it } from "vitest";
import { fromRepair } from "../shared/availability";
import {
  budgetMinutes,
  burn,
  credit,
  freezeDay,
  monthAvailability,
  releases,
  toggleIncident,
  type Plan,
} from "./budget";
import { failuresBy, hoursIn, SPAN_HOURS, stateAt, timeline } from "./repair";

describe("an up and down timeline", () => {
  it("fills the 60 days with no gaps or overlaps", () => {
    const segs = timeline(80, 8);
    expect(segs[0]).toEqual({ state: "up", start: 0, end: 80 });
    expect(segs.at(-1)!.end).toBe(SPAN_HOURS);
    for (let i = 1; i < segs.length; i++) {
      expect(segs[i]!.start).toBe(segs[i - 1]!.end);
      expect(segs[i]!.state).not.toBe(segs[i - 1]!.state);
    }
    expect(hoursIn(segs, "up", SPAN_HOURS) + hoursIn(segs, "down", SPAN_HOURS)).toBeCloseTo(SPAN_HOURS, 9);
  });

  it("fails 16 times in 60 days when it breaks every 80 hours and takes 8 to fix", () => {
    const segs = timeline(80, 8);
    expect(failuresBy(segs, SPAN_HOURS)).toBe(16);
    expect(stateAt(segs, 79)).toBe("up");
    expect(stateAt(segs, 81)).toBe("down");
  });

  it("measures close to MTBF ÷ (MTBF + MTTR) over 60 days", () => {
    const segs = timeline(80, 8);
    expect(hoursIn(segs, "up", SPAN_HOURS) / SPAN_HOURS).toBeCloseTo(fromRepair(80, 8), 1);
  });

  it("repairing twice as fast gives the same availability as failing half as often", () => {
    expect(fromRepair(80, 4)).toBeCloseTo(fromRepair(160, 8), 12);
    const faster = timeline(80, 4);
    const rarer = timeline(160, 8);
    expect(failuresBy(faster, SPAN_HOURS)).toBeGreaterThan(failuresBy(rarer, SPAN_HOURS));
  });

  it("matches the quiz: 999 hours up and 1 hour to repair is 99.9%", () => {
    expect(fromRepair(999, 1)).toBe(0.999);
  });
});

describe("an error budget month", () => {
  const start: Plan = { slo: 0.999, incidents: [] };

  it("allows about 43.8 minutes of downtime at 99.9%", () => {
    expect(budgetMinutes(0.999)).toBeCloseTo(43.8, 1);
    expect(budgetMinutes(0.9999)).toBeCloseTo(4.38, 2);
  });

  it("burns down on the days incidents happen", () => {
    const plan = toggleIncident(toggleIncident(start, 4, 5), 11, 30);
    const left = burn(plan);
    expect(left[2]).toBeCloseTo(43.8, 1);
    expect(left[3]).toBeCloseTo(38.8, 1);
    expect(left[10]).toBeCloseTo(8.8, 1);
    expect(left[29]).toBeCloseTo(8.8, 1);
    expect(freezeDay(plan)).toBeNull();
    expect(releases(plan).every((r) => r.shipped)).toBe(true);
  });

  it("halts the releases after the day the budget runs out", () => {
    const plan = toggleIncident(toggleIncident(start, 4, 30), 12, 30);
    expect(freezeDay(plan)).toBe(12);
    const shipped = releases(plan).filter((r) => r.shipped).map((r) => r.day);
    expect(shipped).toEqual([2, 5, 9, 12]);
  });

  it("clicking a day again removes its incident", () => {
    expect(toggleIncident(toggleIncident(start, 7, 120), 7, 5)).toEqual(start);
  });

  it("a stricter SLO runs out sooner from the same incidents", () => {
    const incidents = [{ day: 3, minutes: 5 }, { day: 20, minutes: 30 }];
    expect(freezeDay({ slo: 0.999, incidents })).toBeNull();
    expect(freezeDay({ slo: 0.9995, incidents })).toBe(20);
    expect(freezeDay({ slo: 0.9999, incidents })).toBe(3);
  });

  it("owes a credit only below the SLA, more the further it falls", () => {
    expect(credit(0.999)).toBe(0);
    expect(credit(0.995)).toBe(0);
    expect(credit(0.994)).toBe(10);
    expect(credit(0.985)).toBe(30);
    expect(credit(0.9)).toBe(100);
  });

  it("one 8-hour outage falls below 99% and earns a 30% credit", () => {
    const plan = toggleIncident(start, 15, 480);
    expect(monthAvailability(plan)).toBeCloseTo(0.989, 3);
    expect(credit(monthAvailability(plan))).toBe(30);
  });
});
