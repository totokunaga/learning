import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { replay, type Fs, type FsEvent } from "./fs";

/** Plays a list of file system writes one at a time, so a student can watch the order. */
export function usePlayback(start: Fs, ms = 420) {
  const reduce = useReducedMotion();
  const [run, setRun] = useState<{ base: Fs; events: readonly FsEvent[]; shown: number }>({ base: start, events: [], shown: 0 });
  const playing = run.shown < run.events.length;
  useTicker(playing, ms, () => setRun((r) => ({ ...r, shown: Math.min(r.events.length, r.shown + 1) })));
  const shown = run.events.slice(0, run.shown);
  return {
    fs: replay(run.base, shown),
    /** Where the file system ends up once every write lands. Plan the next operation from here. */
    end: replay(run.base, run.events),
    last: shown.at(-1),
    playing,
    /** Starts playing `events` from the current end state. */
    play: (events: readonly FsEvent[]) =>
      setRun((r) => ({ base: replay(r.base, r.events), events, shown: reduce ? events.length : 0 })),
    reset: (fs: Fs) => setRun({ base: fs, events: [], shown: 0 }),
  };
}
