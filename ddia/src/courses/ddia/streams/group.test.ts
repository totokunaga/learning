import { describe, expect, it } from "vitest";
import { COMMIT_EVERY, PARTITIONS, RETAIN, assign, crash, initial, join, lag, setSpeed, step, type GroupState } from "./group";

const run = (s: GroupState, ticks: number) => {
  for (let i = 0; i < ticks; i++) s = step(s);
  return s;
};

const unread = (s: GroupState) => s.partitions.reduce((n, p) => n + p.end - p.position, 0);

describe("assign", () => {
  it("gives every partition to exactly one member, in runs, like Kafka's range assignor", () => {
    expect(assign(["A"])).toEqual(["A", "A", "A"]);
    expect(assign(["A", "B"])).toEqual(["A", "A", "B"]);
    expect(assign(["A", "B", "C"])).toEqual(["A", "B", "C"]);
    expect(assign([])).toEqual([null, null, null]);
  });

  it("leaves a fourth member idle, because 3 partitions can't be split 4 ways", () => {
    const owner = assign(["A", "B", "C", "D"]);
    expect(owner).toEqual(["A", "B", "C"]);
    expect(owner).not.toContain("D");
  });
});

describe("step", () => {
  it("lets two fast members keep up: lag never passes the commit interval and nothing is lost", () => {
    let s = initial();
    for (let i = 0; i < 60; i++) {
      s = step(s);
      for (const p of s.partitions) expect(lag(p)).toBeLessThanOrEqual(COMMIT_EVERY);
    }
    expect(unread(s)).toBe(0);
    expect(s.missed).toBe(0);
    expect(s.duplicates).toBe(0);
  });

  it("makes a slow member fall behind on its partition while the others stay current", () => {
    let s = setSpeed(join(initial()), "C", "slow");
    s = run(s, 15);
    expect(s.owner[2]).toBe("C");
    expect(lag(s.partitions[2]!)).toBeGreaterThanOrEqual(9);
    expect(s.partitions[0]!.end - s.partitions[0]!.position).toBe(0);
  });

  it("lets one member alone fall behind with three partitions, one message per tick", () => {
    const s = run(crash(initial(), "B"), 12);
    expect(s.owner).toEqual(["A", "A", "A"]);
    expect(unread(s)).toBe(12);
  });

  it("deletes old messages, so a member that falls too far behind misses some", () => {
    let s = setSpeed(initial(), "B", "slow");
    s = run(s, 40);
    const p = s.partitions[2]!;
    expect(s.missed).toBeGreaterThan(0);
    expect(p.end - p.start).toBe(RETAIN);
    expect(p.position).toBeGreaterThanOrEqual(p.start);
  });
});

describe("rebalancing", () => {
  it("rereads what a crashed member processed after its last commit, and skips nothing", () => {
    let s = run(initial(), COMMIT_EVERY + 2);
    const before = s.partitions[2]!;
    const uncommitted = before.position - before.committed;
    expect(uncommitted).toBeGreaterThan(0);

    s = crash(s, "B");
    expect(s.owner[2]).toBe("A");
    expect(s.partitions[2]!.position).toBe(before.committed);

    s = run(s, 10);
    expect(s.duplicates).toBe(uncommitted);
    expect(s.partitions[2]!.twice).toHaveLength(uncommitted);
    expect(s.missed).toBe(0);
  });

  it("reads nothing twice when a member joins, because everyone commits first", () => {
    let s = run(initial(), COMMIT_EVERY + 2);
    s = run(join(s), 10);
    expect(s.owner).toEqual(["A", "B", "C"]);
    expect(s.duplicates).toBe(0);
  });

  it("keeps the offsets in order through any mix of actions", () => {
    let s = initial();
    const actions = [join, (x: GroupState) => crash(x, "A"), join, join, (x: GroupState) => setSpeed(x, "B", "slow"), (x: GroupState) => crash(x, "C")];
    for (let i = 0; i < 120; i++) {
      if (i % 9 === 0) s = actions[(i / 9) % actions.length]!(s);
      s = step(s);
      expect(s.partitions).toHaveLength(PARTITIONS);
      for (const p of s.partitions) {
        expect(p.start).toBeLessThanOrEqual(p.committed);
        expect(p.committed).toBeLessThanOrEqual(p.position);
        expect(p.position).toBeLessThanOrEqual(p.end);
        expect(p.end - p.start).toBeLessThanOrEqual(RETAIN);
      }
    }
  });
});
