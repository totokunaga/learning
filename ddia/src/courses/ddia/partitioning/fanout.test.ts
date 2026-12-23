import { describe, expect, it } from "vitest";
import { PARTITION_STEPS, asks, slowChance, touched } from "./fanout";

describe("requests per operation", () => {
  it("asks every partition to search a local index, and one to search a global index", () => {
    for (const p of PARTITION_STEPS) {
      expect(touched("local", "search", p)).toHaveLength(p);
      expect(touched("global", "search", p)).toHaveLength(1);
    }
  });

  it("writes one partition with a local index, and up to three with a global index", () => {
    for (const p of PARTITION_STEPS) {
      expect(touched("local", "write", p)).toHaveLength(1);
      const global = touched("global", "write", p);
      expect(global.length).toBeGreaterThanOrEqual(1);
      expect(global.length).toBeLessThanOrEqual(Math.min(3, p));
    }
    expect(touched("global", "write", 100)).toHaveLength(3);
  });

  it("writes the car and both its index entries, wherever each one lives", () => {
    for (const p of PARTITION_STEPS)
      for (const kind of ["local", "global"] as const) {
        const keys = asks(kind, "write", p).flatMap((a) => a.keys);
        expect(keys.sort()).toEqual(["car:734", "color:red", "make:honda"]);
      }
  });

  it("only names partitions that exist", () => {
    for (const p of PARTITION_STEPS)
      for (const kind of ["local", "global"] as const)
        for (const op of ["search", "write"] as const)
          for (const n of touched(kind, op, p)) {
            expect(n).toBeGreaterThanOrEqual(0);
            expect(n).toBeLessThan(p);
          }
  });
});

describe("slowChance", () => {
  it("gives the 63% of The Tail at Scale for 100 servers that are each slow 1 time in 100", () => {
    expect(slowChance(1)).toBeCloseTo(0.01, 6);
    expect(slowChance(100)).toBeCloseTo(0.634, 3);
  });

  it("gives almost one in five for 2,000 servers that are each slow 1 time in 10,000", () => {
    expect(slowChance(2000, 0.0001)).toBeCloseTo(0.181, 3);
  });
});
