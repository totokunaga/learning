/**
 * The reduce phase of one job as a timeline of task attempts, for measuring job time.
 * 8 reduce tasks run on 8 machines, one each, and a task's time grows with its work.
 * Problems: one task owns a hot key and gets `HOT_FACTOR` times the work, or one machine is `SLOW_FACTOR` times slower.
 * Fixes: backup tasks (Dean and Ghemawat 2004, section 3.6), or splitting the hot key over every task and adding a
 * small combine step (DDIA p. 408).
 */
export const TASKS = 8;
export const BASE_SECONDS = 10;
export const HOT_TASK = 2;
export const HOT_FACTOR = 4;
export const SLOW_MACHINE = 5;
export const SLOW_FACTOR = 5;
export const COMBINE_SECONDS = 2;

export type Setup = { readonly hotKey: boolean; readonly slowMachine: boolean; readonly backups: boolean; readonly splitHotKey: boolean };

export type Attempt = {
  readonly task: number;
  /** A backup is a second copy of a task, started near the end of the job. */
  readonly kind: "primary" | "backup" | "combine";
  readonly start: number;
  readonly end: number;
  /** False when another copy of the same task finished first and this one was killed. */
  readonly won: boolean;
  readonly hot: boolean;
  readonly slow: boolean;
};

export type Run = {
  readonly attempts: readonly Attempt[];
  /** When each first-stage task finished, by its first copy to finish. */
  readonly taskEnd: readonly number[];
  readonly jobEnd: number;
  readonly median: number;
  readonly slowest: number;
};

const medianOf = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length / 2;
  return s.length % 2 ? s[Math.floor(mid)]! : (s[mid - 1]! + s[mid]!) / 2;
};

export function simulate(setup: Setup): Run {
  const split = setup.hotKey && setup.splitHotKey;
  const extra = setup.hotKey ? BASE_SECONDS * (HOT_FACTOR - 1) : 0;
  const work = Array.from({ length: TASKS }, (_, i) =>
    split ? BASE_SECONDS + extra / TASKS : BASE_SECONDS + (i === HOT_TASK ? extra : 0),
  );
  const slow = (i: number) => setup.slowMachine && i === SLOW_MACHINE;
  const primaryEnd = work.map((w, i) => w * (slow(i) ? SLOW_FACTOR : 1));

  // Backups start when the first machine runs out of work, on idle healthy machines, for every task still running.
  const idleAt = Math.min(...primaryEnd);
  const backupEnd = primaryEnd.map((end, i) => (setup.backups && end > idleAt ? idleAt + work[i]! : Infinity));
  const taskEnd = primaryEnd.map((end, i) => Math.min(end, backupEnd[i]!));

  const attempts: Attempt[] = [];
  for (let i = 0; i < TASKS; i++) {
    const hot = setup.hotKey && !split && i === HOT_TASK;
    const primaryWon = primaryEnd[i]! <= backupEnd[i]!;
    attempts.push({ task: i, kind: "primary", start: 0, end: taskEnd[i]!, won: primaryWon, hot, slow: slow(i) });
    if (backupEnd[i] !== Infinity)
      attempts.push({ task: i, kind: "backup", start: idleAt, end: taskEnd[i]!, won: !primaryWon, hot, slow: false });
  }

  const stageEnd = Math.max(...taskEnd);
  const jobEnd = split ? stageEnd + COMBINE_SECONDS : stageEnd;
  if (split) attempts.push({ task: TASKS, kind: "combine", start: stageEnd, end: jobEnd, won: true, hot: false, slow: false });

  return { attempts, taskEnd, jobEnd, median: medianOf(taskEnd), slowest: Math.max(...taskEnd) };
}
