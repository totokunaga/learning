import { describe, expect, it } from "vitest";
import { SLOW_MACHINE, TASKS, simulate, type Setup } from "./timeline";

const none: Setup = { hotKey: false, slowMachine: false, backups: false, splitHotKey: false };
const all: Setup[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((b) => ({
  hotKey: !!(b & 1),
  slowMachine: !!(b & 2),
  backups: !!(b & 4),
  splitHotKey: !!(b & 8),
}));

describe("job time is set by the slowest task", () => {
  it("finishes in 10 s when every task has the same work", () => {
    const run = simulate(none);
    expect(run.jobEnd).toBe(10);
    expect(run.attempts.filter((a) => a.kind === "backup")).toEqual([]);
  });

  it("waits 50 s for one task on a machine 5 times slower", () => {
    const run = simulate({ ...none, slowMachine: true });
    expect(run.jobEnd).toBe(50);
    expect(run.median).toBe(10);
    expect(run.slowest / run.median).toBe(5);
  });

  it("finishes at 20 s when a backup copy of the slow task starts at 10 s", () => {
    const run = simulate({ ...none, slowMachine: true, backups: true });
    expect(run.jobEnd).toBe(20);
    const slow = run.attempts.filter((a) => a.task === SLOW_MACHINE);
    expect(slow.map((a) => [a.kind, a.won])).toEqual([
      ["primary", false],
      ["backup", true],
    ]);
  });

  it("cannot speed up a hot key with backups, because the copy has the same work", () => {
    const hot = simulate({ ...none, hotKey: true });
    const withBackups = simulate({ ...none, hotKey: true, backups: true });
    expect(hot.jobEnd).toBe(40);
    expect(withBackups.jobEnd).toBe(40);
    expect(withBackups.attempts.find((a) => a.kind === "backup")?.won).toBe(false);
  });

  it("spreads a split hot key over every task, then adds a short combine step", () => {
    const run = simulate({ ...none, hotKey: true, splitHotKey: true });
    expect(run.taskEnd.every((e) => e === 13.75)).toBe(true);
    expect(run.jobEnd).toBe(15.75);
  });

  it("does nothing when there is no hot key to split", () => {
    expect(simulate({ ...none, splitHotKey: true })).toEqual(simulate(none));
  });

  it("never gets slower when backups are turned on, and keeps one winning copy per task", () => {
    for (const s of all) {
      if (s.backups) continue;
      expect(simulate({ ...s, backups: true }).jobEnd).toBeLessThanOrEqual(simulate(s).jobEnd);
    }
    for (const s of all) {
      const winners = simulate(s).attempts.filter((a) => a.won && a.kind !== "combine");
      expect(winners.map((a) => a.task).sort()).toEqual(Array.from({ length: TASKS }, (_, i) => i));
    }
  });
});
