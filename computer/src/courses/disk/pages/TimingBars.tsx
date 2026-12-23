import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";

type Kind = "SLC" | "MLC" | "TLC";
type Op = "read" | "program" | "erase";

/** Raw flash times in microseconds, as [low, high]. OSTEP, Figure 44.2. */
const TIMES: Readonly<Record<Kind, Readonly<Record<Op, readonly [number, number]>>>> = {
  SLC: { read: [25, 25], program: [200, 300], erase: [1500, 2000] },
  MLC: { read: [50, 50], program: [600, 900], erase: [3000, 3000] },
  TLC: { read: [75, 75], program: [900, 1350], erase: [4500, 4500] },
};

const OPS: readonly { op: Op; name: Bi }[] = [
  { op: "read", name: { en: "Read a page", ja: "ページを読む" } },
  { op: "program", name: { en: "Program a page", ja: "ページに書き込む" } },
  { op: "erase", name: { en: "Erase a block", ja: "ブロックを消去する" } },
];

const MAX_US = 4500;
/** Slow motion: one real millisecond plays as one second. */
const SECONDS_PER_US = 1 / 1000;

const fmt = (us: number) => (us >= 1000 ? `${(us / 1000).toLocaleString("en", { maximumFractionDigits: 2 })} ms` : `${us} µs`);
const range = ([lo, hi]: readonly [number, number]): Bi =>
  lo === hi ? { en: fmt(lo), ja: fmt(lo) } : { en: `${fmt(lo)} to ${fmt(hi)}`, ja: `${fmt(lo)}〜${fmt(hi)}` };

export function TimingBars() {
  const t = useT();
  const [kind, setKind] = useState<Kind>("TLC");
  const [run, setRun] = useState(0);
  const [finished, setFinished] = useState<readonly Op[]>([]);
  const times = TIMES[kind];
  const start = () => {
    setFinished([]);
    setRun((r) => r + 1);
  };

  return (
    <>
      <div className="pg-pills" role="radiogroup" aria-label={t({ en: "Cell type", ja: "セルの種類" })}>
        {(Object.keys(TIMES) as Kind[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={k === kind}
            className={k === kind ? "pg-pill active" : "pg-pill"}
            onClick={() => {
              setKind(k);
              setRun(0);
              setFinished([]);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="pg-times">
        {OPS.map(({ op, name }) => {
          const [lo, hi] = times[op];
          return (
            <div key={op} className="pg-time">
              <div className="pg-time-head">
                <b>{t(name)}</b>
                {finished.includes(op) && (
                  <span className="pg-time-done" data-testid={`pg-done-${op}`}>
                    <T en="done" ja="完了" /> {finished.indexOf(op) + 1}
                  </span>
                )}
                <span className="pg-time-value" data-testid={`pg-time-${op}`}>
                  {t(range(times[op]))}
                </span>
              </div>
              <div className="pg-time-track">
                <motion.div
                  className="pg-time-range"
                  initial={false}
                  animate={{ left: `${(lo / MAX_US) * 100}%`, width: `${((hi - lo) / MAX_US) * 100}%` }}
                />
                <motion.div
                  key={`${kind}-${run}`}
                  className={`pg-time-bar ${op}`}
                  data-testid={`pg-bar-${op}`}
                  initial={{ width: run > 0 ? "0%" : `${(lo / MAX_US) * 100}%` }}
                  animate={{ width: `${(lo / MAX_US) * 100}%` }}
                  transition={run > 0 ? { duration: lo * SECONDS_PER_US, ease: "linear" } : { duration: 0.4 }}
                  onAnimationComplete={() => run > 0 && setFinished((f) => (f.includes(op) ? f : [...f, op]))}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={start}>
          <T en="Start all three at once" ja="3つを同時に始める" />
        </button>
        <span className="pg-note">
          <T
            en="The bars move 1,000 times slower than real time, so 1 ms takes 1 second. The faint part of a bar is the range of typical values."
            ja="バーは実際の1,000分の1の速さで動くので、1 ms が1秒になります。バーのうすい部分は、よくある値の幅です。"
          />
        </span>
      </div>
    </>
  );
}
