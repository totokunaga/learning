import { describe, expect, it } from "vitest";
import { BAD, CHANGES, REQUESTS, SERVERS, replay, rollingUpgrade, type Change } from "./upgrade";

const outcomes = (change: Change, keepUnknown: boolean) => rollingUpgrade({ change, keepUnknown }).map((r) => r.outcome);

describe("a rolling upgrade", () => {
  it("runs smoothly while every server is still on v1", () => {
    for (const change of CHANGES) {
      const before = rollingUpgrade({ change, keepUnknown: false }).filter((r) => r.upgraded === 0);
      expect(before.length).toBeGreaterThan(0);
      expect(before.every((r) => r.outcome === "ok")).toBe(true);
    }
  });

  it("moves servers to v2 one at a time and ends with all of them there", () => {
    const o = { change: "addOptional" as const, keepUnknown: true };
    expect(replay(o, 0).versions).toEqual([1, 1, 1, 1]);
    expect(replay(o, REQUESTS).versions).toEqual(Array(SERVERS).fill(2));
    const steps = Array.from({ length: REQUESTS + 1 }, (_, i) => replay(o, i).versions.filter((v) => v === 2).length);
    for (let i = 1; i < steps.length; i++) expect(steps[i]! - steps[i - 1]!).toBeLessThanOrEqual(1);
  });

  it("with an optional new field, never fails a read: old code ignores it and new code uses a default", () => {
    const got = outcomes("addOptional", true);
    expect(got).toContain("ignored");
    expect(got).toContain("default");
    expect(got.some((x) => BAD.has(x))).toBe(false);
  });

  it("loses the new field when old code rewrites a record and drops what it does not know", () => {
    expect(outcomes("addOptional", false)).toContain("lost");
    expect(outcomes("addOptional", true)).toContain("kept");
  });

  it("with a required new field, breaks new code on old records, even after the upgrade ends", () => {
    const after = rollingUpgrade({ change: "addRequired", keepUnknown: true }).filter((r) => r.upgraded === SERVERS);
    expect(after.map((r) => r.outcome)).toContain("error");
  });

  it("with a changed tag number, leaves readers on both sides without the value", () => {
    const got = rollingUpgrade({ change: "changeTag", keepUnknown: true });
    expect(got.some((r) => r.version === 1 && r.outcome === "missing")).toBe(true);
    expect(got.some((r) => r.version === 2 && r.outcome === "missing")).toBe(true);
  });

  it("never calls a read of a record that lost its value a success", () => {
    for (const change of ["addOptional", "changeTag"] as const) {
      const got = rollingUpgrade({ change, keepUnknown: false });
      const lostAt = got.findIndex((r) => r.outcome === "lost");
      expect(lostAt).toBeGreaterThanOrEqual(0);
      const record = got[lostAt]!.record;
      const later = got.slice(lostAt + 1).filter((r) => r.record === record && r.version === 2);
      expect(later.length).toBeGreaterThan(0);
      for (const r of later) expect(r.outcome).toBe("gone");
    }
  });

  it("counts every request once", () => {
    const s = replay({ change: "changeTag", keepUnknown: false }, REQUESTS);
    expect(Object.values(s.counts).reduce((a, b) => a + b, 0)).toBe(REQUESTS);
    expect(s.records.some((r) => r.damaged)).toBe(true);
  });
});
