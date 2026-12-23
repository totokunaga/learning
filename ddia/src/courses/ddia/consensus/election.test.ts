import { describe, expect, it } from "vitest";
import { MAJORITY, SIZE, currentLeader, initialCluster, isLeader, staleLeaders, step, type Action, type Cluster, type Entry } from "./election";

function run(actions: readonly Action[], start: Cluster = initialCluster()) {
  let c = start;
  const outcomes = [];
  for (const a of actions) {
    const s = step(c, a);
    c = s.cluster;
    outcomes.push(s.outcome);
  }
  return { cluster: c, outcomes };
}

const values = (log: readonly Entry[]) => log.map((e) => `${e.value}@${e.term}`);

describe("leader election and majority writes", () => {
  it("starts with node 0 leading epoch 1, and a write reaches all five nodes", () => {
    const { cluster, outcomes } = run([{ kind: "write", node: 0 }]);
    expect(currentLeader(cluster)).toBe(0);
    expect(outcomes[0]).toEqual({ kind: "committed", node: 0, term: 1, value: 2, copies: 5 });
    for (const n of cluster.nodes) expect(n.committed).toBe(2);
  });

  it("refuses a write sent to a follower", () => {
    const { outcomes } = run([{ kind: "write", node: 3 }]);
    expect(outcomes[0]).toEqual({ kind: "not-leader", node: 3, leader: 0 });
  });

  it("lets only the majority side of a cut commit, and drops the minority's write after healing", () => {
    const { cluster, outcomes } = run([
      { kind: "cut" },
      { kind: "write", node: 0 }, // the old leader can reach only node 1
      { kind: "elect", node: 2 }, // nodes 2, 3, 4 form a majority
      { kind: "write", node: 2 },
      { kind: "heal" },
      { kind: "write", node: 0 }, // the old leader hears of epoch 2
      { kind: "write", node: 2 },
    ]);
    expect(outcomes[1]).toMatchObject({ kind: "uncommitted", node: 0, copies: 2 });
    expect(outcomes[2]).toEqual({ kind: "elected", node: 2, term: 2, votes: 3 });
    expect(outcomes[3]).toMatchObject({ kind: "committed", node: 2, term: 2, copies: 3 });
    expect(outcomes[5]).toEqual({ kind: "stepped-down", node: 0, term: 2 });
    expect(outcomes[6]).toMatchObject({ kind: "committed", copies: 5 });
    const logs = cluster.nodes.map((n) => values(n.log));
    for (const l of logs) expect(l).toEqual(["1@1", "2@2", "3@2"]);
    expect(currentLeader(cluster)).toBe(2);
  });

  it("leaves every log as it was when a stale leader's write is rejected", () => {
    const before = run([{ kind: "cut" }, { kind: "write", node: 0 }, { kind: "elect", node: 2 }, { kind: "heal" }]).cluster;
    const s = step(before, { kind: "write", node: 0 });
    expect(s.outcome).toEqual({ kind: "stepped-down", node: 0, term: 2 });
    expect(s.cluster.nodes.map((n) => values(n.log))).toEqual(before.nodes.map((n) => values(n.log)));
  });

  it("leaves no leader when the new leader crashes, while the cut-off old leader still believes it leads", () => {
    const { cluster } = run([{ kind: "cut" }, { kind: "elect", node: 2 }, { kind: "crash", node: 2 }]);
    expect(currentLeader(cluster)).toBeNull();
    expect(staleLeaders(cluster)).toEqual([0]);
  });

  it("can't elect anyone on the minority side of a cut", () => {
    const { outcomes } = run([{ kind: "cut" }, { kind: "elect", node: 1 }]);
    expect(outcomes[1]).toEqual({ kind: "lost-election", node: 1, term: 2, votes: 2 });
  });

  it("survives 2 crashed nodes out of 5 but not 3", () => {
    const two = run([{ kind: "crash", node: 0 }, { kind: "crash", node: 1 }, { kind: "elect", node: 2 }]);
    expect(two.outcomes[2]).toMatchObject({ kind: "elected", votes: 3 });
    const three = run([{ kind: "crash", node: 0 }, { kind: "crash", node: 1 }, { kind: "crash", node: 2 }, { kind: "elect", node: 3 }]);
    expect(three.outcomes[3]).toMatchObject({ kind: "lost-election", votes: 2 });
    expect(MAJORITY).toBe(3);
  });

  it("never elects a node that is missing a committed write", () => {
    const { outcomes } = run([
      { kind: "crash", node: 3 },
      { kind: "crash", node: 4 },
      { kind: "write", node: 0 }, // committed on nodes 0, 1, 2
      { kind: "crash", node: 0 },
      { kind: "restart", node: 3 },
      { kind: "restart", node: 4 },
      { kind: "elect", node: 3 }, // nodes 1 and 2 have a newer log and say no
    ]);
    expect(outcomes[2]).toMatchObject({ kind: "committed", copies: 3 });
    expect(outcomes[6]).toMatchObject({ kind: "lost-election", votes: 2 });
  });
});

/** A small seeded random generator, so failures repeat. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomAction(r: () => number): Action {
  const node = Math.floor(r() * SIZE);
  const k = r();
  if (k < 0.3) return { kind: "elect", node };
  if (k < 0.6) return { kind: "write", node };
  if (k < 0.75) return { kind: "crash", node };
  if (k < 0.9) return { kind: "restart", node };
  return r() < 0.5 ? { kind: "cut" } : { kind: "heal" };
}

describe("safety under random crashes, cuts and elections", () => {
  it("has at most one leader per epoch and never loses a committed write", () => {
    for (let seed = 1; seed <= 400; seed++) {
      const r = rng(seed);
      let c = initialCluster();
      const leaders = new Map<number, number>();
      let committed: readonly Entry[] = c.nodes[0]!.log;
      for (let i = 0; i < 60; i++) {
        const s = step(c, randomAction(r));
        c = s.cluster;
        c.nodes.forEach((n, j) => {
          if (!isLeader(n, j)) return;
          const prev = leaders.get(n.term);
          expect(prev === undefined || prev === j, `seed ${seed}: two leaders in epoch ${n.term}`).toBe(true);
          leaders.set(n.term, j);
        });
        if (s.outcome.kind === "elected") {
          const log = c.nodes[s.outcome.node]!.log;
          expect(values(log.slice(0, committed.length)), `seed ${seed}: new leader lost a committed write`).toEqual(values(committed));
        }
        if (s.outcome.kind === "committed") committed = c.nodes[s.outcome.node]!.log;
      }
    }
  });
});
