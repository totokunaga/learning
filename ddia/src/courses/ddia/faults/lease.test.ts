import { describe, expect, it } from "vitest";
import { believesAt, eventAt, frozenAt, leaseAt, PAUSES, simulateLease, storedAt } from "./lease";

describe("leases and fencing tokens", () => {
  it("never hands out two leases at once, and each new lease has a bigger token", () => {
    for (const p of PAUSES)
      for (const fencing of [false, true]) {
        const run = simulateLease(p, fencing);
        for (let i = 1; i < run.leases.length; i++) {
          expect(run.leases[i]!.from).toBeGreaterThanOrEqual(run.leases[i - 1]!.to);
          expect(run.leases[i]!.token).toBeGreaterThan(run.leases[i - 1]!.token);
        }
      }
  });

  it("keeps both writes, in token order, when client 1 does not pause", () => {
    const run = simulateLease(0, false);
    expect(run.writes.map((w) => [w.token, w.accepted])).toEqual([
      [33, true],
      [34, true],
    ]);
    expect(run.corrupted).toBe(false);
  });

  it("corrupts the file when a 15 s pause outlasts the lease and nobody checks tokens", () => {
    const run = simulateLease(15, false);
    expect(run.writes.map((w) => [w.by, w.token, w.accepted])).toEqual([
      ["c2", 34, true],
      ["c1", 33, true],
    ]);
    expect(run.corrupted).toBe(true);
  });

  it("rejects the stale token 33 after 34 when the storage checks tokens", () => {
    const run = simulateLease(15, true);
    expect(run.corrupted).toBe(false);
    expect(storedAt(run, run.endS).map((w) => w.by)).toEqual(["c2"]);
    expect(eventAt(run, run.endS)).toMatchObject({ kind: "reject", who: "c1", token: 33, newest: 34 });
  });

  it("corrupts the file for every pause longer than the lease's remaining time plus client 2's head start, without fencing", () => {
    const bad = PAUSES.filter((p) => simulateLease(p, false).corrupted);
    expect(bad).toEqual([10, 15]);
    expect(PAUSES.filter((p) => simulateLease(p, true).corrupted)).toEqual([]);
  });

  it("leaves client 1 believing it holds the lease while client 2 holds it", () => {
    const run = simulateLease(15, true);
    const t = run.writes.find((w) => w.by === "c1")!.at - 0.1;
    expect(leaseAt(run, t)?.holder).toBe("c2");
    expect(believesAt(run, "c1", t)).toBe(true);
    expect(believesAt(run, "c1", run.endS)).toBe(false);
  });

  it("ends every run while client 2's lease is still valid", () => {
    for (const p of PAUSES) {
      const run = simulateLease(p, true);
      expect(leaseAt(run, run.endS)?.holder).toBe("c2");
    }
  });

  it("freezes client 1 only during its pause", () => {
    const run = simulateLease(15, true);
    expect(frozenAt(run, run.pause!.from - 0.1)).toBe(false);
    expect(frozenAt(run, run.pause!.from + 1)).toBe(true);
    expect(frozenAt(run, run.pause!.to)).toBe(false);
    expect(simulateLease(0, true).pause).toBeNull();
  });
});
