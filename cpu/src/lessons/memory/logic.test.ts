import { describe, expect, it } from "vitest";
import {
  HIERARCHY,
  LATCH_START,
  MEMORY,
  emptyCache,
  humanTime,
  isSettled,
  latchTick,
  readCache,
  type Cache,
  type LatchInputs,
  type LatchWires,
} from "./logic";

const NONE: LatchInputs = { set: false, reset: false };
const SET: LatchInputs = { set: true, reset: false };
const RESET: LatchInputs = { set: false, reset: true };

function settle(w: LatchWires, inputs: LatchInputs): LatchWires {
  for (let i = 0; i < 10; i++) {
    if (isSettled(w, inputs)) return w;
    w = latchTick(w, inputs);
  }
  throw new Error("latch never settled");
}

describe("SR latch", () => {
  it("starts out holding 0 and stays there with no input", () => {
    expect(settle(LATCH_START, NONE).q).toBe(false);
  });

  it("stores a 1 when set, and keeps it after the set input goes away", () => {
    const set = settle(LATCH_START, SET);
    expect(set.q).toBe(true);
    expect(settle(set, NONE).q).toBe(true);
  });

  it("goes back to 0 when reset, and keeps the 0 after reset is released", () => {
    const stored = settle(settle(LATCH_START, SET), NONE);
    const cleared = settle(stored, RESET);
    expect(cleared.q).toBe(false);
    expect(settle(cleared, NONE).q).toBe(false);
  });

  it("takes more than one gate delay to flip, because the signal has to travel", () => {
    expect(latchTick(LATCH_START, SET).q).toBe(false);
  });
});

describe("memory hierarchy", () => {
  it("gets slower at every step away from the core", () => {
    const cycles = HIERARCHY.map((id) => MEMORY[id].cycles);
    expect(cycles).toEqual([1, 4, 12, 40, 100, 100_000]);
  });

  it("describes latencies on a human scale", () => {
    expect(humanTime(1).en).toBe("1 second");
    expect(humanTime(40).en).toBe("40 seconds");
    expect(humanTime(100).en).toBe("about 2 minutes");
    expect(humanTime(100_000).en).toBe("about 28 hours");
    expect(humanTime(3_000_000).en).toBe("about 35 days");
  });

  it("describes the same latencies in Japanese", () => {
    expect(humanTime(1).ja).toBe("1秒");
    expect(humanTime(40).ja).toBe("40秒");
    expect(humanTime(100).ja).toBe("約2分");
    expect(humanTime(100_000).ja).toBe("約28時間");
    expect(humanTime(3_000_000).ja).toBe("約35日");
  });
});

describe("cache", () => {
  const load = (cache: Cache, addresses: number[]) => {
    const results = [];
    for (const a of addresses) {
      const r = readCache(cache, a);
      cache = r.cache;
      results.push(r.access);
    }
    return { cache, results };
  };

  it("misses the first time, then hits", () => {
    const { results } = load(emptyCache(4), [5, 5]);
    expect(results.map((r) => r.hit)).toEqual([false, true]);
    expect(results.map((r) => r.cycles)).toEqual([MEMORY.l1.cycles + MEMORY.ram.cycles, MEMORY.l1.cycles]);
  });

  it("fills empty slots before evicting anything", () => {
    const { results } = load(emptyCache(4), [1, 2, 3, 4]);
    expect(results.map((r) => r.slot)).toEqual([0, 1, 2, 3]);
    expect(results.every((r) => r.evicted === null)).toBe(true);
  });

  it("evicts the least recently used line when full", () => {
    const { results } = load(emptyCache(4), [1, 2, 3, 4, 1, 9, 2]);
    expect(results[5]).toMatchObject({ hit: false, evicted: 2 });
    expect(results[6]).toMatchObject({ hit: false, evicted: 3 });
  });

  it("hits every time when a loop reuses data that fits", () => {
    const { results } = load(emptyCache(4), [4, 5, 6, 7, 4, 5, 6, 7]);
    expect(results.map((r) => r.hit)).toEqual([false, false, false, false, true, true, true, true]);
  });
});
