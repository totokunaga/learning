export type IoWait = { after: number; wait: number; on: "disk" | "network" };

export type Process = {
  id: string;
  name: string;
  icon: string;
  color: string;
  work: number;
  io?: IoWait;
};

export type Options = { slice: number; switchCost: number; cores: number };

export type RunEvent = {
  kind: "run";
  core: number;
  pid: string;
  start: number;
  end: number;
  until: "slice" | "io" | "done";
};
export type SwitchEvent = { kind: "switch"; core: number; from: string | null; to: string; start: number; end: number };
export type BlockedEvent = { kind: "blocked"; pid: string; start: number; end: number; on: IoWait["on"] };
export type TimelineEvent = RunEvent | SwitchEvent | BlockedEvent;

type Core =
  | { kind: "idle"; last: string | null }
  | { kind: "switch"; from: string | null; to: string; start: number; left: number }
  | { kind: "run"; pid: string; start: number; used: number };

export function simulate(processes: readonly Process[], opts: Options): TimelineEvent[] {
  const slice = Math.max(1, Math.floor(opts.slice));
  const switchCost = Math.max(0, Math.floor(opts.switchCost));
  const done = new Map(processes.map((p) => [p.id, 0]));
  const wakeAt = new Map<string, number>();
  const finished = new Set<string>();
  const ready: string[] = processes.filter((p) => p.work > 0).map((p) => p.id);
  for (const p of processes) if (p.work <= 0) finished.add(p.id);
  const byId = new Map(processes.map((p) => [p.id, p]));
  const cores: Core[] = Array.from({ length: Math.max(1, opts.cores) }, () => ({ kind: "idle", last: null }));
  const events: TimelineEvent[] = [];
  const limit = processes.reduce((sum, p) => sum + p.work + (p.io?.wait ?? 0), 0) * (switchCost + 2) + 10;

  for (let t = 0; finished.size < processes.length && t < limit; t++) {
    for (const [pid, at] of wakeAt) {
      if (at <= t) {
        wakeAt.delete(pid);
        ready.push(pid);
      }
    }

    cores.forEach((core, i) => {
      if (core.kind !== "idle") return;
      const pid = ready.shift();
      if (pid === undefined) return;
      cores[i] =
        pid === core.last || switchCost === 0
          ? { kind: "run", pid, start: t, used: 0 }
          : { kind: "switch", from: core.last, to: pid, start: t, left: switchCost };
    });

    cores.forEach((core, i) => {
      if (core.kind === "switch") {
        if (--core.left === 0) {
          events.push({ kind: "switch", core: i, from: core.from, to: core.to, start: core.start, end: t + 1 });
          cores[i] = { kind: "run", pid: core.to, start: t + 1, used: 0 };
        }
        return;
      }
      if (core.kind !== "run") return;
      const p = byId.get(core.pid)!;
      const work = done.get(p.id)! + 1;
      done.set(p.id, work);
      core.used++;
      const stop = (until: RunEvent["until"]) => {
        events.push({ kind: "run", core: i, pid: p.id, start: core.start, end: t + 1, until });
        cores[i] = { kind: "idle", last: p.id };
      };
      if (work >= p.work) {
        finished.add(p.id);
        stop("done");
      } else if (p.io && work === p.io.after) {
        events.push({ kind: "blocked", pid: p.id, start: t + 1, end: t + 1 + p.io.wait, on: p.io.on });
        wakeAt.set(p.id, t + 1 + p.io.wait);
        stop("io");
      } else if (core.used >= slice && ready.length > 0) {
        ready.push(p.id);
        stop("slice");
      } else if (core.used >= slice) {
        core.used = 0;
      }
    });
  }
  return events;
}

export type Stats = {
  end: number;
  switchTime: number;
  switchShare: number;
  longestWait: number;
  finishedAt: Record<string, number>;
};

function covers(e: { start: number; end: number }, t: number): boolean {
  return t >= e.start && t < e.end;
}

export function summarize(events: readonly TimelineEvent[], processes: readonly Process[]): Stats {
  const end = events.reduce((m, e) => Math.max(m, e.end), 0);
  const switchTime = events.reduce((sum, e) => sum + (e.kind === "switch" ? e.end - e.start : 0), 0);
  const runTime = events.reduce((sum, e) => sum + (e.kind === "run" ? e.end - e.start : 0), 0);
  const finishedAt: Record<string, number> = {};
  let longestWait = 0;
  for (const p of processes) {
    const mine = events.filter((e) => e.kind !== "switch" && e.pid === p.id);
    const finish = mine.reduce((m, e) => (e.kind === "run" ? Math.max(m, e.end) : m), 0);
    finishedAt[p.id] = finish;
    let streak = 0;
    for (let t = 0; t < finish; t++) {
      streak = mine.some((e) => covers(e, t)) ? 0 : streak + 1;
      longestWait = Math.max(longestWait, streak);
    }
  }
  return { end, switchTime, switchShare: switchTime / Math.max(1, switchTime + runTime), longestWait, finishedAt };
}

export type CoreNow =
  | { kind: "idle" }
  | { kind: "run"; pid: string; event: RunEvent }
  | { kind: "switch"; from: string | null; to: string; progress: number; event: SwitchEvent };

export type ProcNow = {
  status: "ready" | "running" | "switching" | "blocked" | "done";
  work: number;
  core: number | null;
  on?: IoWait["on"];
};

export function snapshot(
  events: readonly TimelineEvent[],
  processes: readonly Process[],
  cores: number,
  t: number,
): { cores: CoreNow[]; procs: Record<string, ProcNow> } {
  const coreNow: CoreNow[] = Array.from({ length: cores }, () => ({ kind: "idle" }));
  const procs: Record<string, ProcNow> = {};
  for (const p of processes) procs[p.id] = { status: "ready", work: 0, core: null };

  for (const e of events) {
    if (e.kind === "run") {
      const proc = procs[e.pid]!;
      proc.work += Math.max(0, Math.min(t, e.end) - e.start);
      if (covers(e, t)) {
        coreNow[e.core] = { kind: "run", pid: e.pid, event: e };
        proc.status = "running";
        proc.core = e.core;
      }
    } else if (e.kind === "switch" && covers(e, t)) {
      coreNow[e.core] = {
        kind: "switch",
        from: e.from,
        to: e.to,
        progress: (t - e.start) / (e.end - e.start),
        event: e,
      };
      procs[e.to]!.status = "switching";
      procs[e.to]!.core = e.core;
    } else if (e.kind === "blocked" && covers(e, t)) {
      procs[e.pid]!.status = "blocked";
      procs[e.pid]!.on = e.on;
    }
  }
  for (const p of processes) {
    const proc = procs[p.id]!;
    if (proc.status === "ready" && proc.work >= p.work) proc.status = "done";
  }
  return { cores: coreNow, procs };
}
