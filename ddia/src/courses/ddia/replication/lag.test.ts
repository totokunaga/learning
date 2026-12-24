import { describe, expect, it } from "vitest";
import { expectedStale, staleShare, trials } from "./lag";

describe("reloading after a write", () => {
  it("a reload is stale exactly when the follower's lag is longer than the wait", () => {
    for (const t of trials({ meanLagMs: 1000, reloadAfterMs: 800, users: 200, ownFromLeader: false }))
      expect(t.stale).toBe(t.lagMs > 800);
  });

  it("waiting longer before the reload means fewer stale reads", () => {
    const share = (reloadAfterMs: number) => staleShare(trials({ meanLagMs: 1000, reloadAfterMs, users: 400, ownFromLeader: false }));
    expect(share(200)).toBeGreaterThan(share(1000));
    expect(share(1000)).toBeGreaterThan(share(3000));
  });

  it("the simulated share is close to the expected share", () => {
    const ts = trials({ meanLagMs: 1500, reloadAfterMs: 1000, users: 5000, ownFromLeader: false });
    expect(staleShare(ts)).toBeCloseTo(expectedStale(1500, 1000), 1);
  });

  it("reading your own comments from the leader is never stale", () => {
    expect(staleShare(trials({ meanLagMs: 5000, reloadAfterMs: 100, users: 100, ownFromLeader: true }))).toBe(0);
  });
});
