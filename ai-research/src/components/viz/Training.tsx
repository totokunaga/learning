import { useEffect, useState } from "react";
import { T } from "../../i18n";
import { percent } from "./scale";

export type Trainable = { step: () => void };
const finished = new Map<string, Trainable>();

/**
 * Trains in short slices between frames, so the page stays usable. `key` names the run: the same key is trained once
 * and then remembered. `progress` goes from 0 to 1.
 */
export function useTraining<M extends Trainable>(key: string, make: () => M, steps: number): { model: M | null; progress: number } {
  const [state, setState] = useState({ key: "", done: 0 });
  useEffect(() => {
    if (finished.has(key)) {
      setState({ key, done: steps });
      return;
    }
    const model = make();
    let done = 0;
    let timer = 0;
    const slice = () => {
      const end = performance.now() + 14;
      while (done < steps && performance.now() < end) {
        model.step();
        done++;
      }
      if (done === steps) finished.set(key, model);
      setState({ key, done });
      if (done < steps) timer = window.setTimeout(slice, 0);
    };
    timer = window.setTimeout(slice, 60);
    return () => window.clearTimeout(timer);
    // The key names everything `make` depends on.
  }, [key, steps]);
  const model = (finished.get(key) as M | undefined) ?? null;
  return { model, progress: model ? 1 : state.key === key ? state.done / steps : 0 };
}

/** Stands in for a stage while its model trains. */
export function Training({ progress }: { progress: number }) {
  return (
    <div className="viz-training" role="status">
      <span>
        <T en={`Training in your browser, ${percent(progress)}`} ja={`ブラウザの中で学習中です（${percent(progress)}）`} />
      </span>
      <span className="viz-training-bar">
        <span style={{ width: `${progress * 100}%` }} />
      </span>
    </div>
  );
}
