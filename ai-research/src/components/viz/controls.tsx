import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { toneColor, type Tone } from "./Plot";
import { plain } from "./scale";

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = plain,
}: {
  label: Bi;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const t = useT();
  return (
    <label className="viz-slider">
      <span>
        {t(label)} <b>{format(value)}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={format(value)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** One choice out of a few, as pills. The options are a record, so every value has a label. */
export function Choice<V extends string>({ label, options, value, onChange }: { label: Bi; options: Readonly<Record<V, Bi>>; value: V; onChange: (v: V) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="viz-choice" role="radiogroup" aria-labelledby={id}>
      <span id={id} className="viz-choice-label">
        {t(label)}
      </span>
      {(Object.keys(options) as V[]).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} className={v === value ? "viz-pill on" : "viz-pill"} onClick={() => onChange(v)}>
          {t(options[v])}
        </button>
      ))}
    </div>
  );
}

/** The sentence that says what the student is looking at right now. It changes with the state. */
export function Readout({ children }: { children: ReactNode }) {
  return (
    <p className="viz-readout" aria-live="polite">
      {children}
    </p>
  );
}

/** Small tiles, one number each. */
export function Stats({ items }: { items: readonly { name: Bi; value: ReactNode }[] }) {
  const t = useT();
  return (
    <dl className="viz-stats">
      {items.map((i) => (
        <div key={i.name.en}>
          <dt>{t(i.name)}</dt>
          <dd>{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Bar = {
  id: string;
  /** A word in the demo's data, such as a token, may be a plain string. */
  name: Bi | string;
  value: number;
  tone?: Tone;
  /** Draws the bar faded, such as a token that was cut. */
  off?: boolean;
};

/** Horizontal bars that grow and shrink. Negative values grow left from a middle line. */
export function Bars({ bars, max, format = plain }: { bars: readonly Bar[]; max: number; format?: (v: number) => string }) {
  const t = useT();
  const signed = bars.some((b) => b.value < 0);
  return (
    <div className="viz-bars">
      {bars.map((b) => {
        const share = Math.min(1, Math.abs(b.value) / max) * (signed ? 50 : 100);
        return (
          <div key={b.id} className={b.off ? "viz-bar off" : "viz-bar"}>
            <span className="viz-bar-name">{typeof b.name === "string" ? b.name : t(b.name)}</span>
            <span className={signed ? "viz-bar-track signed" : "viz-bar-track"}>
              <motion.span
                initial={false}
                animate={{ width: `${share}%`, left: signed ? `${b.value < 0 ? 50 - share : 50}%` : "0%" }}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
                style={{ background: toneColor(b.tone ?? 1) }}
              />
            </span>
            <span className="viz-bar-value">{format(b.value)}</span>
          </div>
        );
      })}
    </div>
  );
}

/** The color of a number in a heat map: blue for positive, orange for negative, and stronger up to `max`, where `strength` percent of the color is mixed in. */
export const heatColor = (v: number, max: number, strength = 100) =>
  `color-mix(in srgb, var(--s${v < 0 ? 2 : 1}) ${(Math.min(1, Math.abs(v) / max) * strength).toFixed(0)}%, var(--panel-2))`;

/** A table of numbers colored by size. `div` colors negatives and positives differently. A wide one scrolls inside its own box. */
export function MatrixGrid({
  data,
  label,
  rows,
  cols,
  max,
  kind = "seq",
  format = plain,
  active,
  onCell,
}: {
  data: readonly (readonly number[])[];
  label: Bi;
  rows?: readonly ReactNode[];
  cols?: readonly ReactNode[];
  /** The value that gets the full color. */
  max: number;
  kind?: "seq" | "div";
  format?: (v: number) => string;
  /** Outlines these cells. */
  active?: (r: number, c: number) => boolean;
  /** Makes cells buttons. */
  onCell?: (r: number, c: number) => void;
}) {
  const t = useT();
  return (
    <div className="viz-matrix-scroll">
      <table className="viz-matrix" aria-label={t(label)}>
        {cols && (
          <thead>
            <tr>
              {rows && <td />}
              {cols.map((c, i) => (
                <th key={i} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {data.map((row, r) => (
            <tr key={r}>
              {rows && <th scope="row">{rows[r]}</th>}
              {row.map((v, c) => {
                const background = heatColor(kind === "div" ? v : Math.abs(v), max, 65);
                const className = active?.(r, c) ? "viz-cell on" : "viz-cell";
                return (
                  <td key={c}>
                    {onCell ? (
                      <button type="button" className={className} style={{ background }} aria-pressed={active?.(r, c) ?? false} onClick={() => onCell(r, c)}>
                        {format(v)}
                      </button>
                    ) : (
                      <span className={className} style={{ background }}>
                        {format(v)}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Calls `onTick` every `ms` while `running`. Uses the latest callback without resetting the timer. */
export function useTicker(running: boolean, ms: number, onTick: () => void) {
  const cb = useRef(onTick);
  cb.current = onTick;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => cb.current(), ms);
    return () => window.clearInterval(id);
  }, [running, ms]);
}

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

type Player = {
  /** From 0 to `steps - 1`. */
  i: number;
  steps: number;
  playing: boolean;
  go: (i: number) => void;
  toggle: () => void;
};

/** Walks through `steps` frames, by hand or by timer. Compute all frames first, then draw frame `i`. */
export function usePlayer(steps: number, ms = 900): Player {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const i = Math.min(at, steps - 1);
  const last = i >= steps - 1;
  useEffect(() => {
    if (last) setPlaying(false);
  }, [last]);
  useTicker(playing && !last, ms, () => setAt(Math.min(i + 1, steps - 1)));
  return {
    i,
    steps,
    playing,
    go: (n) => {
      setPlaying(false);
      setAt(Math.max(0, Math.min(steps - 1, n)));
    },
    toggle: () => {
      if (last) setAt(0);
      setPlaying(!playing);
    },
  };
}

export function PlayerControls({ player }: { player: Player }) {
  const { i, steps, playing, go, toggle } = player;
  return (
    <div className="controls viz-player">
      <button type="button" className="btn primary" onClick={toggle}>
        {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
      </button>
      <button type="button" className="btn" disabled={i === 0} onClick={() => go(i - 1)}>
        <T en="Back" ja="戻る" />
      </button>
      <button type="button" className="btn" disabled={i === steps - 1} onClick={() => go(i + 1)}>
        <T en="Next step" ja="次へ進む" />
      </button>
      <button type="button" className="btn" disabled={i === 0} onClick={() => go(0)}>
        <T en="Start over" ja="最初から" />
      </button>
      <span className="viz-player-count">
        {i + 1} / {steps}
      </span>
    </div>
  );
}
