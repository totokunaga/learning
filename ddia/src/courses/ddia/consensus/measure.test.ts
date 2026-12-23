import { describe, expect, it } from "vitest";
import { ALICE, answer, verdict } from "./linear";
import { FOLLOWER_SITES, LEADER_SITE, commit, greatCircleKm, majority, roundTripMs, tolerated } from "./quorum";

describe("Alice and Bob", () => {
  it("Alice sees the final score from the up-to-date follower", () => {
    expect(answer(ALICE)).toBe("final");
  });

  it("is not linearizable when Bob reads the lagging follower after Alice saw the score", () => {
    expect(verdict({ at: 2000, from: "lagging" })).toMatchObject({ bob: "playing", linearizable: false });
  });

  it("is linearizable once the lagging follower has caught up, or when Bob asks the leader", () => {
    expect(verdict({ at: 4500, from: "lagging" })).toMatchObject({ bob: "final", linearizable: true });
    expect(verdict({ at: 1500, from: "leader" })).toMatchObject({ bob: "final", linearizable: true, bobWaitsMs: 180 });
  });
});

describe("majorities", () => {
  it("matches the etcd FAQ table of cluster size, majority and failure tolerance", () => {
    const table = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, majority(n), tolerated(n)]);
    expect(table).toEqual([
      [1, 1, 0],
      [2, 2, 0],
      [3, 2, 1],
      [4, 3, 1],
      [5, 3, 2],
      [6, 4, 2],
      [7, 4, 3],
      [8, 5, 3],
      [9, 5, 4],
    ]);
  });

  it("puts the follower sites at their real distances from Tokyo", () => {
    const km = Object.fromEntries(FOLLOWER_SITES.map((s) => [s.id, Math.round(greatCircleKm(LEADER_SITE, s) / 100) * 100]));
    expect(km).toEqual({ osaka: 400, seoul: 1200, singapore: 5300, sydney: 7800, frankfurt: 9300, virginia: 10900 });
  });
});

describe("commit time", () => {
  const ms = (id: string) => roundTripMs(FOLLOWER_SITES.find((s) => s.id === id)!);

  it("waits for the nearest followers that make a majority", () => {
    expect(commit(3, new Set())).toMatchObject({ kind: "ok", slowest: "osaka", acks: 1 });
    expect(commit(5, new Set())).toMatchObject({ kind: "ok", slowest: "seoul", acks: 2 });
    expect(commit(7, new Set())).toMatchObject({ kind: "ok", slowest: "singapore", acks: 3 });
  });

  it("slows down when near followers crash, and stops when too few are left", () => {
    const r = commit(5, new Set(["osaka", "seoul"]));
    expect(r).toMatchObject({ kind: "ok", slowest: "sydney" });
    expect(r.kind === "ok" && r.ms).toBeCloseTo(ms("sydney"));
    expect(commit(5, new Set(["osaka", "seoul", "singapore"]))).toEqual({ kind: "stuck", up: 2, need: 3 });
  });

  it("gains nothing from a fourth node: 4 nodes need 3 votes and survive 1 failure, like 3", () => {
    expect(commit(4, new Set(["osaka"]))).toMatchObject({ kind: "ok" });
    expect(commit(4, new Set(["osaka", "seoul"]))).toMatchObject({ kind: "stuck" });
    expect(commit(3, new Set(["osaka"]))).toMatchObject({ kind: "ok" });
  });
});
