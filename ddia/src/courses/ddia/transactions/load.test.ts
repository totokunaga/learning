import { describe, expect, it } from "vitest";
import { LOAD_LEVELS, measure } from "./load";

describe("load test", () => {
  it("one client never conflicts: no aborts, no lost updates, one commit every 4 ms at every level", () => {
    for (const level of LOAD_LEVELS)
      expect(measure({ level, clients: 1, rows: 2 })).toEqual({ perSecond: 250, abortRate: 0, p99: 4, lostPer100: 0 });
  });

  it("read committed never aborts, but loses more increments as clients crowd onto fewer rows", () => {
    const crowded = measure({ level: "read-committed", clients: 8, rows: 5 });
    const spread = measure({ level: "read-committed", clients: 8, rows: 100 });
    expect(crowded.abortRate).toBe(0);
    expect(crowded.lostPer100).toBeGreaterThan(spread.lostPer100);
    expect(spread.lostPer100).toBeGreaterThan(0);
  });

  it("2PL and SSI never lose an increment, at any load", () => {
    for (const level of ["two-phase-locking", "ssi"] as const)
      for (const clients of [2, 8, 16])
        for (const rows of [2, 10, 100]) expect(measure({ level, clients, rows }).lostPer100).toBe(0);
  });

  it("2PL and SSI pay for it with aborts, slower throughput and a longer tail as contention rises", () => {
    for (const level of ["two-phase-locking", "ssi"] as const) {
      const crowded = measure({ level, clients: 8, rows: 5 });
      const spread = measure({ level, clients: 8, rows: 100 });
      expect(crowded.abortRate).toBeGreaterThan(spread.abortRate);
      expect(crowded.perSecond).toBeLessThan(spread.perSecond);
      expect(crowded.p99).toBeGreaterThan(spread.p99);
      expect(crowded.perSecond).toBeLessThan(measure({ level: "read-committed", clients: 8, rows: 5 }).perSecond);
    }
  });
});
