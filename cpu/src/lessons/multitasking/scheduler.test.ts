import { describe, expect, it } from "vitest";
import { APPS, withGameThreads } from "./apps";
import { simulate, snapshot, summarize, type Process, type TimelineEvent } from "./scheduler";

const SLICES = [1, 2, 3, 4, 6, 8, 12];
const CORES = [1, 2, 4];

function runs(events: readonly TimelineEvent[]) {
  return events.flatMap((e) => (e.kind === "run" ? [e] : []));
}

function overlaps(a: { start: number; end: number }, b: { start: number; end: number }) {
  return a.start < b.end && b.start < a.end;
}

describe("round-robin scheduler", () => {
  it("gives every process exactly its total work", () => {
    for (const cores of CORES) {
      for (const slice of SLICES) {
        const events = simulate(APPS, { slice, switchCost: 1, cores });
        for (const p of APPS) {
          const ran = runs(events)
            .filter((r) => r.pid === p.id)
            .reduce((sum, r) => sum + r.end - r.start, 0);
          expect(ran, `${p.id} slice=${slice} cores=${cores}`).toBe(p.work);
        }
      }
    }
  });

  it("never finishes later with more cores", () => {
    for (const slice of SLICES) {
      const ends = CORES.map((cores) => summarize(simulate(APPS, { slice, switchCost: 1, cores }), APPS).end);
      expect(ends[1]!, `slice=${slice}`).toBeLessThanOrEqual(ends[0]!);
      expect(ends[2]!, `slice=${slice}`).toBeLessThanOrEqual(ends[1]!);
      expect(ends[2]!).toBeLessThan(ends[0]!);
    }
  });

  it("does not run a process while it is waiting for I/O", () => {
    for (const cores of CORES) {
      const events = simulate(APPS, { slice: 2, switchCost: 1, cores });
      const blocked = events.flatMap((e) => (e.kind === "blocked" ? [e] : []));
      expect(blocked.map((b) => b.pid).sort()).toEqual(["browser", "music"]);
      for (const b of blocked) {
        const app = APPS.find((a) => a.id === b.pid)!;
        expect(b.end - b.start).toBe(app.io!.wait);
        for (const r of runs(events).filter((r) => r.pid === b.pid)) expect(overlaps(r, b)).toBe(false);
        for (const s of events.filter((e) => e.kind === "switch" && e.to === b.pid)) expect(overlaps(s, b)).toBe(false);
      }
    }
  });

  it("keeps each core doing one thing at a time, and each process on one core at a time", () => {
    for (const cores of CORES) {
      const events = simulate(withGameThreads(APPS), { slice: 2, switchCost: 1, cores });
      const onCore = events.flatMap((e) => (e.kind === "blocked" ? [] : [e]));
      for (const a of onCore) {
        for (const b of onCore) {
          if (a === b) continue;
          if (a.core === b.core) expect(overlaps(a, b)).toBe(false);
          if (a.kind === "run" && b.kind === "run" && a.pid === b.pid) expect(overlaps(a, b)).toBe(false);
        }
      }
    }
  });

  it("tiny slices waste more time switching; big slices make programs wait longer for a turn", () => {
    const tiny = summarize(simulate(APPS, { slice: 1, switchCost: 1, cores: 1 }), APPS);
    const huge = summarize(simulate(APPS, { slice: 12, switchCost: 1, cores: 1 }), APPS);
    expect(tiny.switchShare).toBeGreaterThan(huge.switchShare);
    expect(huge.longestWait).toBeGreaterThan(tiny.longestWait);
  });

  it("charges a context switch only when the core changes process", () => {
    const solo: Process[] = [{ id: "solo", name: "Solo", icon: "", color: "", work: 5 }];
    const events = simulate(solo, { slice: 1, switchCost: 1, cores: 1 });
    expect(events.filter((e) => e.kind === "switch")).toHaveLength(1);
    expect(summarize(events, solo).end).toBe(6);
  });

  it("lets a second thread of the same program use another core", () => {
    const whole = summarize(simulate(APPS, { slice: 2, switchCost: 1, cores: 4 }), APPS);
    const split = withGameThreads(APPS);
    const threaded = summarize(simulate(split, { slice: 2, switchCost: 1, cores: 4 }), split);
    expect(threaded.end).toBeLessThan(whole.end);
  });

  it("snapshot reports running, waiting-for-I/O and done at the right times", () => {
    const events = simulate(APPS, { slice: 2, switchCost: 1, cores: 1 });
    const block = events.find((e) => e.kind === "blocked" && e.pid === "browser")!;
    const mid = (block.start + block.end) / 2;
    const now = snapshot(events, APPS, 1, mid);
    expect(now.procs.browser).toMatchObject({ status: "blocked", on: "network", work: 2 });
    expect(Object.values(now.procs).filter((p) => p.status === "running").length).toBeLessThanOrEqual(1);
    const end = summarize(events, APPS).end;
    const after = snapshot(events, APPS, 1, end);
    for (const p of APPS) expect(after.procs[p.id]).toMatchObject({ status: "done", work: p.work });
  });
});
