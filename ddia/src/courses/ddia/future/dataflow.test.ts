import { describe, expect, it } from "vitest";
import {
  CONSUMERS,
  RACE_ITEM,
  TICK_MS,
  analyticsView,
  busy,
  corrupted,
  initial,
  lag,
  rebuildTicks,
  replay,
  searchView,
  settle,
  step,
  type Action,
  type World,
} from "./dataflow";

const run = (w: World, actions: readonly Action[]) => actions.reduce(step, w);
const ticks = (w: World, n: number) => run(w, Array.from({ length: n }, () => ({ type: "tick" }) as const));

describe("log mode", () => {
  it("starts with every store caught up and matching the database", () => {
    const w = initial("log");
    expect(w.log).toHaveLength(3);
    for (const c of CONSUMERS) {
      expect(lag(w, c)).toBe(0);
      expect(w.stores[c].table).toEqual(w.db);
    }
    expect(busy(w)).toBe(false);
  });

  it("keeps every store equal to the database once writes and races settle", () => {
    const sequences: Action[][] = [
      [{ type: "race" }],
      [{ type: "race" }, { type: "race" }, { type: "race" }],
      [{ type: "write", client: 0 }, { type: "race" }, { type: "write", client: 1 }, { type: "tick" }, { type: "race" }],
      Array.from({ length: 9 }, (_, i) => (i % 3 === 0 ? { type: "race" } : { type: "write", client: (i % 2) as 0 | 1 })),
    ];
    for (const seq of sequences) {
      const w = settle(run(initial("log"), seq));
      expect(busy(w)).toBe(false);
      for (const c of CONSUMERS) {
        expect(w.stores[c].table).toEqual(w.db);
        expect(lag(w, c)).toBe(0);
      }
      expect(replay(w.log)).toEqual(w.db);
    }
  });

  it("puts the race's two writes in one order in the log, the order the database received them", () => {
    const w = settle(step(initial("log"), { type: "race" }));
    const lamp = w.log.filter((e) => e.item === RACE_ITEM && e.id >= 3);
    expect(lamp.map((e) => e.client)).toEqual([0, 1]);
    expect(w.db[RACE_ITEM]).toBe(0);
  });

  it("lets the slowest reader fall furthest behind during a burst of writes", () => {
    let w = initial("log");
    for (let i = 0; i < 5; i++) w = step(w, { type: "write", client: 0 });
    w = ticks(w, 8);
    expect(lag(w, "analytics")).toBeGreaterThan(lag(w, "cache"));
    expect(lag(w, "cache")).toBeGreaterThanOrEqual(0);
  });

  it("finds a corrupted store only by auditing, and a rebuild from the log repairs it", () => {
    let w = step(initial("log"), { type: "corrupt", store: "cache" });
    expect(w.audit).toBeNull();
    expect(lag(w, "cache")).toBe(0);
    w = step(w, { type: "audit" });
    expect(w.audit).toEqual({ cache: 2, search: 0, analytics: 0 });
    w = step(w, { type: "write", client: 1 });
    expect(w.audit).toBeNull();
    w = settle(w);
    expect(corrupted(w, "cache")).toBeGreaterThan(0);
    w = settle(step(w, { type: "rebuild", store: "cache" }));
    expect(corrupted(w, "cache")).toBe(0);
    expect(w.stores.cache.table).toEqual(w.db);
    expect(w.stores.cache.rebuilding).toBe(false);
  });

  it("leaves a wiped store empty and behind until it is rebuilt", () => {
    let w = settle(step(initial("log"), { type: "wipe", store: "search" }));
    expect(w.stores.search.table).toEqual([null, null, null]);
    expect(lag(w, "search")).toBe(w.log.length);
    expect(searchView(w.stores.search.table)).toEqual([false, false, false]);
    w = step(w, { type: "rebuild", store: "search" });
    expect(w.stores.search.rebuilding).toBe(true);
    w = settle(w);
    expect(w.stores.search.table).toEqual(w.db);
    expect(w.stores.search.rebuilding).toBe(false);
  });

  it("takes log size divided by read rate to rebuild", () => {
    let w = initial("log");
    for (let i = 0; i < 9; i++) w = step(w, { type: "write", client: 0 });
    w = settle(w);
    const size = w.log.length;
    expect(size).toBe(12);
    for (const c of CONSUMERS) {
      const start = step(w, { type: "rebuild", store: c });
      const done = settle(start);
      expect(done.tick - start.tick).toBe(rebuildTicks(c, size));
    }
    expect(rebuildTicks("analytics", size) * TICK_MS).toBeGreaterThan(rebuildTicks("cache", size) * TICK_MS);
  });
});

describe("dual writes", () => {
  it("leaves the first race's stores disagreeing with the database for good", () => {
    const w = ticks(settle(step(initial("dual"), { type: "race" })), 50);
    expect(busy(w)).toBe(false);
    expect(w.db[RACE_ITEM]).toBe(0);
    expect(w.stores.cache.table[RACE_ITEM]).toBe(2);
    expect(corrupted(w, "cache")).toBe(1);
    expect(CONSUMERS.filter((c) => corrupted(w, c) > 0).length).toBeGreaterThanOrEqual(2);
  });

  it("agrees by luck on the third race, when both writes reach every system in the same order", () => {
    const w = settle(run(initial("dual"), [{ type: "race" }, { type: "race" }]));
    const third = settle(step(w, { type: "race" }));
    expect(third.log).toEqual([]);
    for (const c of CONSUMERS) expect(corrupted(third, c)).toBe(0);
  });

  it("cannot rebuild, because there is no log to replay", () => {
    const w = step(initial("dual"), { type: "wipe", store: "cache" });
    expect(step(w, { type: "rebuild", store: "cache" }).stores.cache).toEqual(w.stores.cache);
  });
});

describe("views", () => {
  it("show the same table as a search for in-stock items and as counts per status", () => {
    expect(searchView([0, 1, 0])).toEqual([true, false, true]);
    expect(analyticsView([0, 1, 0])).toEqual([2, 1, 0]);
    expect(analyticsView([null, 2, null])).toEqual([0, 0, 1]);
  });
});
