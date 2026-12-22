/**
 * A job moves through `stages` in order. With hazards, the second-to-last stage
 * is "execute" and the last is "write back":
 * - `needs: k` means the job cannot execute until job k has written its result.
 * - `branch` means the next job cannot be fetched until this one has executed.
 */
export type Job = { label: string; needs?: number; branch?: boolean };

export type Timeline = {
  stages: number;
  /** enter[i][s] = the cycle in which job i starts stage s. */
  enter: readonly (readonly number[])[];
  cycles: number;
};

export type Cell = { stage: number; stalled: boolean };

export function schedule(jobs: readonly Job[], stages: number, pipelined: boolean): Timeline {
  const exec = stages - 2;
  const write = stages - 1;
  const enter: number[][] = [];
  const leave = (i: number, s: number): number => {
    const row = enter[i]!;
    return s + 1 < stages ? row[s + 1]! : row[s]! + 1;
  };

  jobs.forEach((job, i) => {
    const row: number[] = [];
    for (let s = 0; s < stages; s++) {
      let t = s === 0 ? 0 : row[s - 1]! + 1;
      if (i > 0 && pipelined) t = Math.max(t, leave(i - 1, s));
      if (i > 0 && !pipelined && s === 0) t = Math.max(t, leave(i - 1, write));
      if (s === exec && job.needs !== undefined && job.needs < i) t = Math.max(t, leave(job.needs, write));
      if (s === 0 && i > 0 && jobs[i - 1]!.branch) t = Math.max(t, leave(i - 1, exec));
      row.push(t);
    }
    enter.push(row);
  });

  const lastRow = enter[enter.length - 1];
  return { stages, enter, cycles: lastRow ? lastRow[write]! + 1 : 0 };
}

export function cellAt(tl: Timeline, job: number, cycle: number): Cell | null {
  const row = tl.enter[job];
  if (!row) return null;
  for (let s = 0; s < tl.stages; s++) {
    const start = row[s]!;
    const end = s + 1 < tl.stages ? row[s + 1]! : start + 1;
    if (cycle >= start && cycle < end) return { stage: s, stalled: cycle > start };
  }
  return null;
}

export function occupants(tl: Timeline, cycle: number): (number | null)[] {
  const slots: (number | null)[] = new Array<number | null>(tl.stages).fill(null);
  tl.enter.forEach((_, job) => {
    const cell = cellAt(tl, job, cycle);
    if (cell) slots[cell.stage] = job;
  });
  return slots;
}

export function finishedAfter(tl: Timeline, elapsed: number): number {
  return tl.enter.filter((row) => row[tl.stages - 1]! < elapsed).length;
}
