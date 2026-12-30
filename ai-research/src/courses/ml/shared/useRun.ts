import { useState } from "react";
import { useTicker } from "../../../components/viz";

/** Plays frames that were computed beforehand, once, from the first to the last. It stays on the last one. */
export function useRun<F>(ms = 45) {
  const [run, setRun] = useState<{ frames: readonly F[]; i: number } | null>(null);
  const running = run !== null && run.i < run.frames.length - 1;
  useTicker(running, ms, () => setRun((r) => r && { ...r, i: Math.min(r.i + 1, r.frames.length - 1) }));
  return {
    frame: run ? run.frames[run.i]! : null,
    /** The frames shown so far, for a chart that grows. */
    past: run ? run.frames.slice(0, run.i + 1) : [],
    running,
    start: (frames: readonly F[]) => setRun({ frames, i: 0 }),
    clear: () => setRun(null),
  };
}
