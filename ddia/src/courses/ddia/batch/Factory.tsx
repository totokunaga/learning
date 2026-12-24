import { useEffect, useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Steady, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { buildFactory, KEY_COLOR } from "./factoryScene";
import {
  INPUT,
  KEYS,
  MAX_REDUCERS,
  carryTick,
  nextStop,
  outputsAt,
  phaseAt,
  planJob,
  reducerOf,
  reducerState,
  toyHash,
  type Dataset,
  type Key,
  type Phase,
} from "./job";

const TICK_MS = 320;
/** ThreeView keeps a sphere of radius `fit` in view. The floor is wide and flat, so wide screens need a smaller sphere. */
const WIDE_VIEW = { position: [0, 5.8, 7.4], target: [0, 0.9, 0.3], fit: 3.3 } as const;
const NARROW_VIEW = { ...WIDE_VIEW, fit: 4.1 } as const;
const WIDE_QUERY = "(min-width: 640px)";

function useWide() {
  const [wide, setWide] = useState(() => matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(WIDE_QUERY);
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const CSS_COLOR: Record<(typeof KEY_COLOR)[Key], string> = {
  electron: "var(--electron)",
  accent: "var(--accent)",
  warn: "var(--warn)",
  accent2: "var(--accent-2)",
  good: "var(--good)",
  bad: "var(--bad)",
};

const PHASE: Record<Phase, Bi> = {
  ready: { en: "Ready", ja: "開始前" },
  map: { en: "Map", ja: "map" },
  shuffle: { en: "Shuffle", ja: "シャッフル" },
  reduce: { en: "Reduce", ja: "reduce" },
  done: { en: "Done", ja: "完了" },
};

/** The label of the button that runs the next phase, by the phase that has just finished. */
const NEXT: Record<Phase, Bi> = {
  ready: { en: "Run the map", ja: "mapを実行" },
  map: { en: "Run the shuffle", ja: "シャッフルを実行" },
  shuffle: { en: "Run the reduce", ja: "reduceを実行" },
  reduce: { en: "Run the reduce", ja: "reduceを実行" },
  done: { en: "Run it again", ja: "もう一度実行" },
};

/** The label while a phase runs, by the stop it runs to. */
const RUNNING: Record<"map" | "shuffle" | "reduce", Bi> = {
  map: { en: "Mapping…", ja: "map中…" },
  shuffle: { en: "Shuffling…", ja: "シャッフル中…" },
  reduce: { en: "Reducing…", ja: "reduce中…" },
};

const DATASET: Record<Dataset, Bi> = {
  even: { en: "Even", ja: "均等" },
  skewed: { en: "Skewed", ja: "偏りあり" },
};

const partName = (r: number) => `part-r-${String(r).padStart(5, "0")}`;

export function Factory() {
  const t = useT();
  const [dataset, setDataset] = useState<Dataset>("even");
  const [reducers, setReducers] = useState(3);
  const [tick, setTick] = useState(0);
  const [goal, setGoal] = useState(0);
  const [focus, setFocus] = useState<Key | null>(null);
  const wide = useWide();
  const job = useMemo(() => planJob(INPUT[dataset], reducers), [dataset, reducers]);

  const running = tick < goal;
  useTicker(running, TICK_MS, () => setTick((x) => Math.min(x + 1, goal)));

  const change = (d: Dataset, r: number) => {
    const next = planJob(INPUT[d], r);
    setTick(carryTick(job, next, tick));
    setGoal(carryTick(job, next, goal));
    setDataset(d);
    setReducers(r);
  };

  const phase = phaseAt(job, tick);
  const runningTo = goal <= job.mapEnd ? "map" : goal <= job.shuffleEnd ? "shuffle" : "reduce";
  const atStop = !running && (tick === 0 || tick === job.mapEnd || tick === job.shuffleEnd || tick === job.end);
  const advance = () => {
    if (tick >= job.end) {
      setTick(0);
      setGoal(nextStop(job, 0));
    } else setGoal(nextStop(job, tick));
  };
  const done = outputsAt(job, tick);
  const maxLoad = Math.max(...INPUT.even.map((b) => b.length)) * INPUT.even.length;

  return (
    <div className="batch-factory">
      <ThreeView
        key={wide ? "wide" : "narrow"}
        build={buildFactory}
        state={{ job, tick, focus }}
        view={wide ? WIDE_VIEW : NARROW_VIEW}
        height={wide ? 440 : 380}
        label={{
          en: "A factory floor. Three machines at the back hold input blocks. Belts carry colored pairs to the reducers at the front.",
          ja: "工場のフロア。奥の3台のマシンが入力ブロックを持ち、ベルトが色つきの組を手前のreducerへ運びます。",
        }}
        onPick={(id) => setFocus(id && (KEYS as readonly string[]).includes(id) ? (id as Key) : null)}
      />

      <div className="batch-clock" aria-live="polite">
        <span className="batch-clock-tick mono">{t({ en: `Tick ${tick}`, ja: `ティック${tick}` })}</span>
        <span className="batch-clock-phase">
          <Steady all={Object.values(PHASE).map((p) => t(p))}>{t(PHASE[phase])}</Steady>
        </span>
        {phase === "done" && (
          <span className="batch-clock-sum">
            {t({
              en: `Job time ${job.end} ticks: map ${job.mapEnd}, shuffle ${job.shuffleEnd - job.mapEnd}, reduce ${job.end - job.shuffleEnd}.`,
              ja: `ジョブ時間は${job.end}ティック。map ${job.mapEnd}、シャッフル ${job.shuffleEnd - job.mapEnd}、reduce ${job.end - job.shuffleEnd}です。`,
            })}
          </span>
        )}
      </div>

      <div className="controls">
        <button type="button" className="btn primary batch-run" disabled={!atStop} onClick={advance}>
          ▶ <Steady all={[...Object.values(NEXT), ...Object.values(RUNNING)].map((n) => t(n))}>{t(running ? RUNNING[runningTo] : NEXT[phase])}</Steady>
        </button>
        <button
          type="button"
          className="btn"
          disabled={tick === 0 && goal === 0}
          onClick={() => {
            setTick(0);
            setGoal(0);
          }}
        >
          <T en="Reset" ja="リセット" />
        </button>
      </div>

      <div className="batch-pickers">
        <div className="batch-pills" role="radiogroup" aria-label={t({ en: "Number of reducers", ja: "reducerの数" })}>
          <span className="batch-pills-label">
            <T en="Reducers (R)" ja="reducerの数（R）" />
          </span>
          {Array.from({ length: MAX_REDUCERS }, (_, i) => i + 1).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={r === reducers} className={r === reducers ? "batch-pill on" : "batch-pill"} onClick={() => change(dataset, r)}>
              {r}
            </button>
          ))}
        </div>
        <div className="batch-pills" role="radiogroup" aria-label={t({ en: "Input", ja: "入力" })}>
          <span className="batch-pills-label">
            <T en="Input" ja="入力" />
          </span>
          {(["even", "skewed"] as const).map((d) => (
            <button key={d} type="button" role="radio" aria-checked={d === dataset} className={d === dataset ? "batch-pill on" : "batch-pill"} onClick={() => change(d, reducers)}>
              {t(DATASET[d])}
            </button>
          ))}
        </div>
      </div>

      <div className="batch-keys" aria-label={t({ en: "Pages and the reducer each one goes to", ja: "ページと、それぞれが行くreducer" })}>
        {KEYS.map((k) => {
          const h = toyHash(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={focus === k}
              className={focus === k ? "batch-key on" : focus ? "batch-key dim" : "batch-key"}
              onClick={() => setFocus(focus === k ? null : k)}
            >
              <span className="batch-key-name mono">
                <span className="batch-swatch" style={{ background: CSS_COLOR[KEY_COLOR[k]] }} />
                {k}
              </span>
              <span className="batch-key-hash mono">
                {`${h} mod ${reducers} = ${reducerOf(k, reducers)}`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="batch-reducers">
        {Array.from({ length: reducers }, (_, r) => {
          const s = reducerState(job, r, tick);
          const lines = done.filter((o) => o.reducer === r);
          return (
            <div key={r} className="batch-reducer">
              <div className="batch-reducer-head">
                <strong className="mono">r{r}</strong>
                <span className="batch-reducer-load">
                  {t({ en: `will get ${job.load[r]} values`, ja: `受け取る値${job.load[r]}個` })}
                </span>
                <span className={`batch-reducer-state ${s.kind}`}>
                  {s.kind === "waiting"
                    ? t({ en: "waiting", ja: "待機中" })
                    : s.kind === "working"
                      ? t({ en: `${s.left} left`, ja: `残り${s.left}個` })
                      : t({ en: `done at tick ${s.at}`, ja: `${s.at}ティック目で完了` })}
                </span>
              </div>
              <div className="batch-reducer-bar" aria-hidden>
                <span style={{ width: `${(job.load[r]! / maxLoad) * 100}%` }} />
              </div>
              <div className="batch-reducer-file mono">
                <span className="batch-reducer-name">{partName(r)}</span>
                {lines.length === 0 ? (
                  <span className="batch-reducer-empty">{t({ en: "(empty so far)", ja: "（まだ空）" })}</span>
                ) : (
                  lines.map((o) => (
                    <span key={o.key} className="batch-reducer-line">
                      {o.key} {o.count}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="batch-note">
        <T
          en="The hash here is a toy you can check by hand. It adds up the character codes of the page name, so /home is 47 + 104 + 111 + 109 + 101 = 472. Real systems use stronger hashes. The demo is also simplified in time. One tick is the time to handle one record, and every machine works at the same speed. The real shuffle starts copying as soon as each mapper finishes."
          ja="ここでのハッシュは、手で確かめられるおもちゃです。ページ名の文字コードを足し合わせるので、/homeなら47 + 104 + 111 + 109 + 101 = 472です。本物のシステムは、もっと強いハッシュを使います。時間も簡単にしています。1ティックは記録1件を扱う時間で、どのマシンも同じ速さで働きます。本物のシャッフルは、mapperが1台終わるごとにすぐコピーを始めます。"
        />
      </p>
    </div>
  );
}
