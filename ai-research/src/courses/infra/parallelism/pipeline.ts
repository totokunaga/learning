/**
 * Pipeline schedules on `stages` GPUs with `micro` micro-batches. A forward step takes 1 unit of time and a backward
 * step 2. GPipe (2019) runs every forward and then every backward. 1F1B, as in PipeDream-Flush and Megatron-LM (2021),
 * starts backward passes as soon as it can, so fewer micro-batches wait in memory. Both end at the same time.
 */

export type Schedule = "gpipe" | "1f1b";
export type Kind = "F" | "B";
export type Op = { stage: number; micro: number; kind: Kind; start: number; end: number };

export const DURATION: Readonly<Record<Kind, number>> = { F: 1, B: 2 };

/** The order in which one stage runs its steps. */
function order(schedule: Schedule, stage: number, stages: number, micro: number): { micro: number; kind: Kind }[] {
  const all = Array.from({ length: micro }, (_, j) => j);
  if (schedule === "gpipe") return [...all.map((j) => ({ micro: j, kind: "F" as const })), ...all.map((j) => ({ micro: j, kind: "B" as const }))];
  const warm = Math.min(stages - 1 - stage, micro);
  const out: { micro: number; kind: Kind }[] = [];
  let f = 0;
  let b = 0;
  for (; f < warm; f++) out.push({ micro: f, kind: "F" });
  while (f < micro) {
    out.push({ micro: f++, kind: "F" });
    out.push({ micro: b++, kind: "B" });
  }
  while (b < micro) out.push({ micro: b++, kind: "B" });
  return out;
}

export function simulate(schedule: Schedule, stages: number, micro: number): Op[] {
  const queues = Array.from({ length: stages }, (_, s) => order(schedule, s, stages, micro));
  const done = new Map<string, number>();
  const key = (s: number, j: number, k: Kind) => `${s}:${j}:${k}`;
  const free = Array<number>(stages).fill(0);
  const ops: Op[] = [];
  let left = stages * micro * 2;
  while (left > 0) {
    let moved = false;
    for (let s = 0; s < stages; s++) {
      const next = queues[s]![0];
      if (!next) continue;
      const { micro: j, kind } = next;
      const need = kind === "F" ? (s === 0 ? 0 : done.get(key(s - 1, j, "F"))) : s === stages - 1 ? done.get(key(s, j, "F")) : done.get(key(s + 1, j, "B"));
      if (need === undefined) continue;
      const start = Math.max(free[s]!, need);
      const end = start + DURATION[kind];
      ops.push({ stage: s, micro: j, kind, start, end });
      done.set(key(s, j, kind), end);
      free[s] = end;
      queues[s]!.shift();
      left--;
      moved = true;
    }
    if (!moved) throw new Error("pipeline schedule is stuck");
  }
  return ops;
}

export type Summary = { time: number; bubble: number; inFlight: number };

/** Total time, the share of GPU time spent idle, and the most micro-batches the first GPU holds activations for at once. */
export function summarize(ops: readonly Op[], stages: number, micro: number): Summary {
  const time = Math.max(...ops.map((o) => o.end));
  const busy = stages * micro * (DURATION.F + DURATION.B);
  const first = ops.filter((o) => o.stage === 0).sort((a, b) => a.start - b.start);
  let held = 0;
  let inFlight = 0;
  for (const o of first) {
    held += o.kind === "F" ? 1 : -1;
    inFlight = Math.max(inFlight, held);
  }
  return { time, bubble: 1 - busy / (stages * time), inFlight };
}

/** The idle share GPipe's paper predicts: (p − 1) / (m + p − 1). */
export const bubbleShare = (stages: number, micro: number) => (stages - 1) / (micro + stages - 1);
