import { describe, expect, it } from "vitest";
import { LAG, MAX_WRITES, NODES, apply, lostWrites, run, start, ticks, type Cluster, type Op } from "./cluster";
import { DEPLOYMENTS, INCIDENTS, isUp, promised, survivors, type DeploymentId, type Incident } from "./zones";

const W: Op = { kind: "write" };
const CRASH: Op = { kind: "crash" };
const RESTART: Op = { kind: "restart" };
const FAR = LAG.A.C;
const status = (c: Cluster) => c.writes.map((w) => w.status);

describe("copying writes to replicas", () => {
  it("async tells the client 'saved' at once, before any replica has the copy", () => {
    const c = run(start("async"), [W]);
    expect(status(c)).toEqual(["saved"]);
    expect(c.servers.A.log).toEqual([1]);
    expect(c.servers.B.log).toEqual([]);
    expect(c.servers.C.log).toEqual([]);
  });

  it("the near replica gets the copy before the far one", () => {
    const c = run(start("async"), [W, ...ticks(LAG.A.B)]);
    expect(c.servers.B.log).toEqual([1]);
    expect(c.servers.C.log).toEqual([]);
    expect(run(c, ticks(FAR - LAG.A.B)).servers.C.log).toEqual([1]);
  });

  it("sync makes the client wait for the far replica's copy and its reply", () => {
    const c = run(start("sync"), [W, ...ticks(2 * FAR - 1)]);
    expect(status(c)).toEqual(["waiting"]);
    expect(status(apply(c, { kind: "tick" }))).toEqual(["saved"]);
  });

  it("async: crashing the primary right after a write loses a write the client was told was saved", () => {
    const c = run(start("async"), [W, ...ticks(FAR), W, CRASH]);
    expect(c.primary).toBe("B");
    expect(lostWrites(c)).toEqual([2]);
    expect(c.last).toEqual({ kind: "failover", crashed: "A", promoted: "B", lost: [2], failed: [] });
  });

  it("async: once every copy has arrived, a crash loses nothing", () => {
    const c = run(start("async"), [W, W, ...ticks(FAR), CRASH]);
    expect(lostWrites(c)).toEqual([]);
    expect(c.servers.B.log).toEqual([1, 2]);
  });

  it("promotes the replica with the most writes and copies what the other replica is missing", () => {
    const c = run(start("async"), [W, ...ticks(LAG.A.B), CRASH]);
    expect(c.primary).toBe("B");
    expect(c.servers.C.log).toEqual([]);
    expect(run(c, ticks(LAG.B.C)).servers.C.log).toEqual([1]);
  });

  it("sync: a crash mid-write gives the client an error instead of a false 'saved'", () => {
    const c = run(start("sync"), [W, ...ticks(2 * FAR), W, ...ticks(1), CRASH]);
    expect(status(c)).toEqual(["saved", "failed"]);
    expect(lostWrites(c)).toEqual([]);
  });

  it("the old primary rejoins as a replica, throws away the write nobody else got, and catches up", () => {
    const c = run(start("async"), [W, ...ticks(FAR), W, CRASH, W, RESTART]);
    expect(c.last).toEqual({ kind: "rejoined", node: "A", discarded: [2] });
    expect(c.servers.A.log).toEqual([1]);
    expect(run(c, ticks(LAG.B.A)).servers.A.log).toEqual([1, 3]);
  });

  it("will not crash the last running server", () => {
    const c = run(start("async"), [CRASH, CRASH]);
    expect(NODES.filter((n) => c.servers[n].up)).toEqual(["C"]);
    expect(apply(c, CRASH)).toBe(c);
  });

  it(`stops at ${MAX_WRITES} writes`, () => {
    const c = run(start("async"), Array.from({ length: MAX_WRITES + 2 }, () => W));
    expect(c.writes).toHaveLength(MAX_WRITES);
  });

  it("over any sequence of actions, sync never loses a write it called saved, and async can", () => {
    let seed = 11;
    const rand = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    let asyncLost = 0;
    for (const mode of ["sync", "async"] as const)
      for (let game = 0; game < 200; game++) {
        let c = start(mode);
        for (let step = 0; step < 40; step++) {
          const r = rand(10);
          c = apply(c, r < 3 ? W : r === 3 ? CRASH : r === 4 ? RESTART : { kind: "tick" });
          const lost = lostWrites(c).length;
          if (mode === "sync") expect(lost).toBe(0);
          else asyncLost += lost;
          expect(c.servers[c.primary].up).toBe(true);
        }
      }
    expect(asyncLost).toBeGreaterThan(0);
  });
});

describe("where the copies live", () => {
  const up = (incident: Incident) => Object.fromEntries(DEPLOYMENTS.map((d) => [d, isUp(d, incident)]));

  it("the formula promises the same 99.9999% to every deployment, because it only counts copies", () => {
    for (const d of DEPLOYMENTS) expect(promised(d)).toBeCloseTo(0.999999, 9);
  });

  it("one server dying takes down nobody", () => {
    expect(up("server")).toEqual({ "one-zone": true, "multi-zone": true, "multi-region": true });
  });

  it("a zone losing power takes down all three copies in one zone", () => {
    expect(up("zone")).toEqual({ "one-zone": false, "multi-zone": true, "multi-region": true });
    expect(survivors("one-zone", "zone")).toBe(0);
  });

  it("a region going down leaves only the deployment with a copy in another region", () => {
    expect(up("region")).toEqual({ "one-zone": false, "multi-zone": false, "multi-region": true });
    expect(survivors("multi-region", "region")).toBe(1);
  });

  it("a bad update sent to every server takes down every deployment", () => {
    expect(up("update")).toEqual({ "one-zone": false, "multi-zone": false, "multi-region": false });
  });

  it("spreading copies out never makes an incident worse", () => {
    const order: DeploymentId[] = ["one-zone", "multi-zone", "multi-region"];
    for (const incident of INCIDENTS)
      for (let i = 1; i < order.length; i++)
        expect(survivors(order[i]!, incident)).toBeGreaterThanOrEqual(survivors(order[i - 1]!, incident));
  });
});
