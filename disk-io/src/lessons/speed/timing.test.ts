import { describe, expect, it } from "vitest";
import {
  HDD,
  LADDER,
  LATENCY_NS,
  NVME,
  SATA_SSD,
  SEQUENTIAL_MBPS,
  busyChips,
  doneBy,
  halfTurnMs,
  hddFinishTimes,
  hddRandomMs,
  humanScale,
  iops,
  readOrder,
  ssdFinishTimes,
} from "./timing";

const N = 1024;
const total = (times: readonly number[]) => times.at(-1)!;

describe("hard drive", () => {
  it("waits 4.17 ms for half a turn at 7200 RPM", () => {
    expect(halfTurnMs(HDD)).toBeCloseTo(4.167, 3);
  });

  it("takes about 13.2 ms per random read, about 76 reads per second", () => {
    expect(hddRandomMs(HDD)).toBeCloseTo(13.19, 2);
    expect(Math.round(iops("hdd"))).toBe(76);
  });

  it("reads 4 MiB in order in about 34 ms, but needs about 13.5 s for the same blocks scattered", () => {
    expect(total(hddFinishTimes(HDD, "sequential", N))).toBeCloseTo(34.1, 1);
    expect(total(hddFinishTimes(HDD, "random", N)) / 1000).toBeCloseTo(13.5, 1);
  });
});

describe("SSD", () => {
  it("reads 4 MiB in order in 0.72 ms by keeping all 16 chips busy", () => {
    expect(total(ssdFinishTimes(NVME, "sequential", N))).toBeCloseTo(0.72, 6);
    expect(busyChips(NVME, "sequential", 0)).toHaveLength(16);
  });

  it("reads the scattered blocks one at a time in about 47 ms, one chip at a time", () => {
    expect(total(ssdFinishTimes(NVME, "random", N))).toBeCloseTo(46.6, 1);
    expect(busyChips(NVME, "random", 5)).toHaveLength(1);
  });

  it("does about 22,000 random reads per second over NVMe, a little fewer over SATA", () => {
    expect(Math.round(iops("nvme") / 1000)).toBe(22);
    expect(iops("sata")).toBeLessThan(iops("nvme"));
    expect(iops("sata")).toBeGreaterThan(iops("nvme") * 0.8);
  });

  it("reads in order at about 5,800 MB/s over NVMe, but the SATA link caps the same flash at 600 MB/s", () => {
    expect(Math.round(SEQUENTIAL_MBPS.nvme)).toBe(5825);
    expect(SEQUENTIAL_MBPS.sata).toBe(600);
    expect(total(ssdFinishTimes(SATA_SSD, "sequential", N))).toBeCloseTo((N * 4096) / 600e3, 6);
  });
});

describe("the race", () => {
  const ratio = (p: "sequential" | "random") => total(hddFinishTimes(HDD, p, N)) / total(ssdFinishTimes(NVME, p, N));

  it("leaves the HDD hundreds of times behind on random reads", () => {
    expect(ratio("random")).toBeGreaterThan(200);
    expect(ratio("random")).toBeLessThan(300);
  });

  it("shrinks the gap a lot for reads in order", () => {
    expect(ratio("sequential")).toBeLessThan(ratio("random") / 5);
  });

  it("visits every block exactly once in both orders", () => {
    for (const p of ["sequential", "random"] as const) {
      expect([...readOrder(p, N)].sort((a, b) => a - b)).toEqual(Array.from({ length: N }, (_, i) => i));
    }
    expect(readOrder("random", N).slice(0, 3)).not.toEqual([0, 1, 2]);
  });

  it("counts finished reads at any moment", () => {
    const times = [1, 2, 2, 5];
    expect([0, 1, 2, 4.9, 5, 99].map((t) => doneBy(times, t))).toEqual([0, 1, 3, 3, 4, 4]);
  });
});

describe("latency ladder", () => {
  it("gets slower at every rung", () => {
    const ns = LADDER.map((id) => LATENCY_NS[id]);
    expect(ns).toEqual([...ns].sort((a, b) => a - b));
  });

  it("puts each read on a human scale where RAM takes one second", () => {
    expect(humanScale("ram")).toEqual({ n: 1, unit: "second" });
    expect(humanScale("nvme")).toEqual({ n: 8, unit: "minute" });
    expect(humanScale("sata")).toEqual({ n: 9, unit: "minute" });
    expect(humanScale("hdd")).toEqual({ n: 37, unit: "hour" });
  });
});
