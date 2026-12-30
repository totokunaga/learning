import { BASE, Run, type Config, type Point } from "../shared/run";
import { smooth } from "../shared/smooth";

/** What a checkpoint holds. With `weights` only, AdamW's averages and the step number are lost. */
export type Keep = "all" | "weights";
/** How long one save takes, counted in steps of training time. Made up for the demo. */
export const SAVE_COST = 5;

export type Story = {
  /** The smoothed loss against the time spent, in steps. Each restart starts a new piece. */
  pieces: (readonly [number, number])[][];
  saves: number[];
  crash: { time: number; step: number; back: number } | null;
  /** Time spent saving, and steps that had to be done again. */
  saving: number;
  redone: number;
  /** Time until the run reached its last step. */
  total: number;
  /** Validation loss at the end. */
  final: number;
};

/**
 * Plays a run of `config` that saves every `every` steps and, if `crashAfter` is set, crashes after that many steps.
 * It restarts from the last checkpoint: with everything saved it continues where the checkpoint was, and with weights
 * only it starts the step count, the schedule, and the data from zero.
 */
const told = new Map<string, Story>();
export function story(every: number, keep: Keep, crashAfter: number | null, config: Config = BASE): Story {
  const key = `${every} ${keep} ${crashAfter}`;
  const known = config === BASE ? told.get(key) : undefined;
  if (known) return known;
  const s = tell(every, keep, crashAfter, config);
  if (config === BASE) told.set(key, s);
  return s;
}

function tell(every: number, keep: Keep, crashAfter: number | null, config: Config): Story {
  const saves: number[] = [];
  let time = 0;
  const pieces: (readonly [number, number])[][] = [];
  const play = (log: readonly Point[], fromStep: number, stopAt: number | null) => {
    const times: number[] = [];
    for (const p of log) {
      if (p.step <= fromStep) continue;
      time++;
      times.push(time);
      if (stopAt !== null && p.step === stopAt) break;
      if (p.step % every === 0 && p.step < config.steps) {
        saves.push(time);
        time += SAVE_COST;
      }
    }
    const used = log.filter((p) => p.step > fromStep).slice(0, times.length);
    pieces.push(smooth(used.map((p) => p.loss), 8).map((v, i) => [times[i]!, v] as const));
  };

  const first = new Run(config);
  const stop = crashAfter === null ? config.steps : Math.min(crashAfter, config.steps - 1);
  let checkpoint = first.save();
  while (first.at < stop) {
    first.step();
    if (first.at % every === 0 && first.at < stop) checkpoint = first.save(keep === "all");
  }
  if (crashAfter === null) {
    while (!first.done) first.step();
    play(first.log, 0, null);
    return { pieces, saves, crash: null, saving: saves.length * SAVE_COST, redone: 0, total: time, final: first.log.at(-1)!.val! };
  }
  play(first.log, 0, stop);
  const crash = { time, step: stop, back: checkpoint.step };
  const again = new Run(config, keep === "all" ? checkpoint : { step: 0, params: checkpoint.params, memory: null, log: [] });
  while (!again.done) again.step();
  play(again.log, keep === "all" ? checkpoint.step : 0, null);
  return {
    pieces,
    saves,
    crash,
    saving: saves.length * SAVE_COST,
    redone: keep === "all" ? stop - checkpoint.step : stop,
    total: time,
    final: again.log.at(-1)!.val!,
  };
}
