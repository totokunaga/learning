import { describe, expect, it } from "vitest";
import { START, addSpare, health, instances, weakSpots } from "./chaos";
import { ERRORS, SERVERS, USERS_PER_SERVER, WATCH, WAVES, order, rollout, usersHit } from "./rollout";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

describe("shipping an update", () => {
  it("a bad update shipped all at once reaches every user before the rollback", () => {
    for (const seed of SEEDS) {
      const last = rollout("all-at-once", "bad", seed).at(-1)!;
      expect(last.status).toBe("rolled-back");
      expect(usersHit(last)).toBe(SERVERS * USERS_PER_SERVER);
    }
  });

  it("a bad update shipped in waves is caught on the 1% canary", () => {
    for (const seed of SEEDS) {
      const steps = rollout("waves", "bad", seed);
      const last = steps.at(-1)!;
      expect(last.status).toBe("rolled-back");
      expect(last.hit).toBe(WAVES.waves[0]);
      expect(Math.max(...steps.map((s) => s.updated))).toBe(1);
      expect(last.updated).toBe(0);
    }
  });

  it("a good update never trips the rollback and reaches every server either way", () => {
    for (const seed of SEEDS)
      for (const plan of ["all-at-once", "waves"] as const) {
        const steps = rollout(plan, "good", seed);
        expect(steps.at(-1)).toMatchObject({ status: "done", updated: SERVERS, hit: 0 });
        for (const s of steps) if (s.errorRate !== null) expect(s.errorRate).toBeLessThan(ERRORS.limit);
      }
  });

  it("waves are slower: every wave is watched before the next one starts", () => {
    expect(rollout("all-at-once", "good", 1)).toHaveLength(WATCH + 1);
    expect(rollout("waves", "good", 1)).toHaveLength(WAVES.waves.length * WATCH + 1);
    expect(rollout("waves", "good", 1).map((s) => s.updated)).toEqual([1, 1, 1, 10, 10, 10, 50, 50, 50, 100, 100, 100, 100]);
  });

  it("the update order covers every server once", () => {
    expect([...order(3)].sort((a, b) => a - b)).toEqual(Array.from({ length: SERVERS }, (_, i) => i));
  });
});

describe("the chaos monkey", () => {
  it("starts with two weak spots: the single load balancer and the single database", () => {
    expect(weakSpots(START)).toEqual(["lb", "db"]);
    expect(health(START, { tier: "lb", index: 0 })).toBe("down");
    expect(health(START, { tier: "db", index: 0 })).toBe("down");
  });

  it("losing one of two web servers, or the recommendations, does not take the site down", () => {
    expect(health(START, { tier: "web", index: 1 })).toBe("up");
    expect(health(START, { tier: "recs", index: 0 })).toBe("degraded");
    expect(health(START, null)).toBe("up");
  });

  it("after a spare is added at every weak spot, no single failure takes the site down", () => {
    const fixed = weakSpots(START).reduce(addSpare, START);
    expect(weakSpots(fixed)).toEqual([]);
    for (const i of instances(fixed)) expect(health(fixed, i)).not.toBe("down");
    expect(instances(fixed)).toHaveLength(instances(START).length + 2);
  });

  it("stops adding spares at three copies", () => {
    const s = [1, 2, 3, 4].reduce((acc) => addSpare(acc, "web"), START);
    expect(s.web).toBe(3);
  });
});
