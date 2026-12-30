import { useEffect, useRef, useState } from "react";
import { Run, type Config } from "./run";

/** The work of one run, in units of one step of a model with no hidden layer, so progress bars move evenly. */
const workOf = (c: Config) => c.steps * (c.shape.hidden + 8);

/**
 * Trains a list of runs in the browser one after another, 25 milliseconds at a time, so the page stays responsive. Each
 * list has a key, and the final validation losses are kept per key, in order.
 */
export function useLadder<K extends string>() {
  const [losses, setLosses] = useState<Readonly<Partial<Record<K, readonly number[]>>>>(() => ({}) as Partial<Record<K, readonly number[]>>);
  const [busy, setBusy] = useState<{ key: K; share: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Trains `configs[i]` for every i from the first one not yet trained up to `upto`. */
  const train = (key: K, configs: readonly Config[], upto = configs.length) => {
    const done = [...(losses[key] ?? [])];
    let i = done.length;
    if (i >= upto) return;
    const total = configs.slice(i, upto).reduce((s, c) => s + workOf(c), 0);
    let worked = 0;
    let run = new Run(configs[i]!);
    const tick = () => {
      const start = performance.now();
      while (performance.now() - start < 25) {
        run.step();
        worked += workOf(configs[i]!) / configs[i]!.steps;
        if (!run.done) continue;
        done.push(run.log.at(-1)!.val!);
        setLosses((l) => ({ ...l, [key]: [...done] }));
        i++;
        if (i >= upto) {
          setBusy(null);
          return;
        }
        run = new Run(configs[i]!);
      }
      setBusy({ key, share: worked / total });
      timer.current = window.setTimeout(tick, 0);
    };
    setBusy({ key, share: 0 });
    timer.current = window.setTimeout(tick, 0);
  };
  return { losses, busy, train };
}
