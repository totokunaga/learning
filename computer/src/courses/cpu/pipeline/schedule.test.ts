import { describe, expect, it } from "vitest";
import { cellAt, finishedAfter, occupants, schedule, type Job } from "./schedule";

const plain = (n: number): Job[] => Array.from({ length: n }, (_, i) => ({ label: `I${i + 1}` }));
const F = 0;
const E = 2;
const W = 3;

describe("pipeline schedule", () => {
  it("laundry: 4 loads through wash/dry/fold take 12 hours one at a time, 6 as an assembly line", () => {
    expect(schedule(plain(4), 3, false).cycles).toBe(12);
    expect(schedule(plain(4), 3, true).cycles).toBe(6);
  });

  it("a full pipeline finishes one instruction per cycle after it fills", () => {
    const tl = schedule(plain(6), 4, true);
    expect(tl.cycles).toBe(4 + 6 - 1);
    expect([4, 5, 6, 7, 8, 9].map((c) => finishedAfter(tl, c))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("without pipelining, each instruction waits for the previous one to finish", () => {
    const tl = schedule(plain(6), 4, false);
    expect(tl.cycles).toBe(24);
    expect(finishedAfter(tl, 8)).toBe(2);
  });

  it("never puts two instructions in the same stage in the same cycle", () => {
    const jobs: Job[] = [
      { label: "a" },
      { label: "b" },
      { label: "c", needs: 1 },
      { label: "d", branch: true },
      { label: "e" },
    ];
    for (const pipelined of [true, false]) {
      const tl = schedule(jobs, 4, pipelined);
      for (let c = 0; c < tl.cycles; c++) {
        const inStage = [0, 1, 2, 3].map((s) => jobs.filter((_, j) => cellAt(tl, j, c)?.stage === s).length);
        expect(inStage.every((n) => n <= 1)).toBe(true);
      }
    }
  });

  it("a dependent instruction waits (a bubble) until the value it needs is written", () => {
    const jobs: Job[] = [{ label: "LOAD R1" }, { label: "LOAD R2" }, { label: "ADD R3, R1, R2", needs: 1 }];
    const tl = schedule(jobs, 4, true);
    expect(tl.enter[2]![E]).toBeGreaterThan(tl.enter[1]![W]!);
    expect(tl.cycles).toBe(schedule(plain(3), 4, true).cycles + 1);
    const stalls = Array.from({ length: tl.cycles }, (_, c) => cellAt(tl, 2, c)).filter((cell) => cell?.stalled);
    expect(stalls).toHaveLength(1);
    expect(occupants(tl, tl.enter[2]![E]! - 1)[E]).toBeNull();
  });

  it("the instruction after a branch is not fetched until the branch has executed", () => {
    const jobs: Job[] = [{ label: "JNZ loop", branch: true }, { label: "ADD" }];
    const tl = schedule(jobs, 4, true);
    expect(tl.enter[1]![F]).toBe(tl.enter[0]![E]! + 1);
  });

  it("instructions finish in program order", () => {
    const tl = schedule(
      [{ label: "a" }, { label: "b", needs: 0 }, { label: "c", branch: true }, { label: "d" }],
      4,
      true,
    );
    const finish = tl.enter.map((row) => row[W]!);
    expect([...finish].sort((x, y) => x - y)).toEqual(finish);
  });
});
