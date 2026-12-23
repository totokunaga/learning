import { describe, expect, it } from "vitest";
import { CLUSTER_SIZES, faultsPerDay, simulateFarm, type FarmInput } from "./farm";

const base: FarmInput = { disks: 10_000, mttfYears: 30, copies: 3, days: 365, bugDay: null, seed: 7 };

describe("disk farm", () => {
  it("expects about one dead disk a day in 10,000 disks, as the book says", () => {
    expect(faultsPerDay(10_000, 10)).toBeCloseTo(2.74, 2);
    expect(faultsPerDay(10_000, 50)).toBeCloseTo(0.55, 2);
    expect(faultsPerDay(10_000, 27.4)).toBeCloseTo(1, 1);
  });

  it("counts faults close to the expected rate over a year", () => {
    const year = simulateFarm(base);
    const expected = faultsPerDay(10_000, 30) * 365;
    expect(year.at(-1)!.faults).toBeGreaterThan(expected * 0.8);
    expect(year.at(-1)!.faults).toBeLessThan(expected * 1.2);
  });

  it("almost never sees a fault in a small cluster", () => {
    const year = simulateFarm({ ...base, disks: 100 });
    expect(year.at(-1)!.faults).toBeLessThan(10);
  });

  it("loses data on every fault with one copy", () => {
    const year = simulateFarm({ ...base, copies: 1 });
    expect(year.at(-1)!.lost).toBe(year.at(-1)!.faults);
    expect(year.every((d) => d.outcome !== "covered")).toBe(true);
  });

  it("loses nothing to independent faults with three copies", () => {
    for (const disks of CLUSTER_SIZES)
      for (const mttfYears of [10, 50]) {
        const year = simulateFarm({ ...base, disks, mttfYears });
        expect(year.at(-1)!.lost).toBe(0);
      }
  });

  it("loses everything when one bug stops every disk on the same day, copies or not", () => {
    const year = simulateFarm({ ...base, disks: 1_000, bugDay: 200 });
    const bug = year[199]!;
    expect(bug.died).toHaveLength(1_000);
    expect(bug.outcome).toBe("lost");
    expect(bug.lost).toBe(1_000);
    expect(year[198]!.lost).toBe(0);
  });

  it("is the same story every time for one seed", () => {
    expect(simulateFarm(base)).toEqual(simulateFarm(base));
  });
});
