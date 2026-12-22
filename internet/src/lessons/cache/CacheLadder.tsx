import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { apply, EMPTY, load, READ_MS, SOURCES, type Chore, type Copies, type Load, type Source } from "./ladder";

type Shelf = { readonly y: number; readonly name: Bi; readonly where: Bi };

/** One row of the drawing per place the browser can look. */
const SHELF: Record<Source, Shelf> = {
  memory: { y: 92, name: { en: "Memory cache", ja: "メモリキャッシュ" }, where: { en: "RAM, about 0.001 ms", ja: "RAM、約0.001ms" } },
  disk: {
    y: 158,
    name: { en: "Disk cache", ja: "ディスクキャッシュ" },
    where: { en: "flash storage, about 0.1 ms", ja: "フラッシュメモリ、約0.1ms" },
  },
  network: {
    y: 256,
    name: { en: "Server", ja: "サーバー" },
    where: { en: "over the network, about 100 ms", ja: "ネットワークの先、約100ms" },
  },
};
const SHELF_H = 50;
const TOP_Y = 51;
const LANE_X = 52;

/** Seconds of animation per load. The real times differ far more, so the bars below show those. */
const SECONDS: Record<Source, number> = { memory: 0.9, disk: 1.3, network: 2.2 };

const msText = (ms: number) => `${ms < 0.01 ? ms.toFixed(3) : ms < 1 ? ms.toFixed(1) : ms.toFixed(0)} ms`;

const SOURCE_NAME: Record<Source, Bi> = {
  memory: { en: "memory", ja: "メモリ" },
  disk: { en: "disk", ja: "ディスク" },
  network: { en: "network", ja: "ネットワーク" },
};

function caption(last: Load | null): Bi {
  if (!last)
    return {
      en: 'Nothing is saved yet. Press "Load the page" and watch where the browser looks.',
      ja: "まだ何も保存されていません。「ページを読みこむ」を押して、ブラウザがどこを探すかを見てみましょう。",
    };
  switch (last.source) {
    case "network":
      return {
        en: "Neither cache had a copy, so the request left the phone. When the page came back, the browser saved a copy in both caches.",
        ja: "メモリにもディスクにもコピーがなかったので、リクエストはスマホの外に出ました。ページが届くと、ブラウザは両方のキャッシュにコピーを保存しました。",
      };
    case "disk":
      return {
        en: "The memory cache was empty, but the disk cache had a copy. The browser also copied it into the memory cache for next time.",
        ja: "メモリキャッシュは空でしたが、ディスクキャッシュにコピーがありました。ブラウザは次回にそなえて、メモリキャッシュにもコピーを入れました。",
      };
    case "memory":
      return {
        en: "The copy was already in the memory cache, so the browser did not look any further.",
        ja: "コピーがすでにメモリキャッシュにあったので、ブラウザはそれより先を探しませんでした。",
      };
  }
}

function PageIcon({ x, y }: { x: number; y: number }) {
  return (
    <motion.g
      className="cache-page"
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.4 }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      <rect x={x} y={y} width={24} height={30} rx={3} />
      <line x1={x + 5} x2={x + 19} y1={y + 9} y2={y + 9} />
      <line x1={x + 5} x2={x + 19} y1={y + 15} y2={y + 15} />
      <line x1={x + 5} x2={x + 14} y1={y + 21} y2={y + 21} />
    </motion.g>
  );
}

export function CacheLadder() {
  const t = useT();
  const [copies, setCopies] = useState<Copies>(EMPTY);
  const [running, setRunning] = useState<{ n: number; load: Load } | null>(null);
  const [history, setHistory] = useState<readonly { n: number; load: Load }[]>([]);
  const last = running ? null : (history.at(-1)?.load ?? null);

  const start = () => setRunning({ n: (history.at(-1)?.n ?? 0) + 1, load: load(copies) });
  const finish = () => {
    if (!running) return;
    setCopies(running.load.after);
    setHistory((h) => [...h, running].slice(-6));
    setRunning(null);
  };
  const chore = (c: Chore) => setCopies((cs) => apply(cs, c));

  const stopY = running ? SHELF[running.load.source].y + SHELF_H / 2 : TOP_Y;

  return (
    <div className="cache-ladder">
      <svg
        className="cache-svg"
        viewBox="0 0 360 318"
        role="img"
        aria-label={t({ en: "The browser, its two caches, and the server", ja: "ブラウザ、2つのキャッシュ、サーバー" })}
      >
        <rect className="cache-phone" x={8} y={8} width={344} height={214} rx={18} />
        <text className="cache-tag" x={24} y={28}>
          {t({ en: "inside the phone", ja: "スマホの中" })}
        </text>
        <line className="cache-wire" x1={LANE_X} x2={LANE_X} y1={222} y2={SHELF.network.y} />

        <g className="cache-browser">
          <rect x={26} y={36} width={308} height={30} rx={8} />
          <text x={78} y={56}>
            {t({ en: "Browser wants", ja: "ブラウザが探すページ" })} <tspan className="mono">{TRIP.path}</tspan>
          </text>
        </g>

        {SOURCES.map((s) => {
          const sh = SHELF[s];
          const looked = running?.load.looked.includes(s) ?? false;
          const hit = running?.load.source === s;
          const held = s === "network" || copies[s];
          return (
            <g key={s} className={`cache-shelf ${s}${looked ? (hit ? " hit" : " miss") : ""}`}>
              <rect x={26} y={sh.y} width={308} height={SHELF_H} rx={10} />
              <text className="cache-shelf-name" x={78} y={sh.y + 21}>
                {t(sh.name)}
              </text>
              <text className="cache-shelf-where" x={78} y={sh.y + 39}>
                {t(sh.where)}
              </text>
              <AnimatePresence>{held && <PageIcon key="page" x={296} y={sh.y + 10} />}</AnimatePresence>
            </g>
          );
        })}

        <circle className="cache-lane-dot" cx={LANE_X} cy={TOP_Y} r={5} />
        {running && (
          <g className="cache-token">
            <motion.circle
              key={running.n}
              cx={LANE_X}
              r={9}
              initial={{ cy: TOP_Y }}
              animate={{ cy: [TOP_Y, stopY, stopY, TOP_Y] }}
              transition={{ duration: SECONDS[running.load.source], times: [0, 0.42, 0.58, 1], ease: "easeInOut" }}
              onAnimationComplete={finish}
            />
          </g>
        )}
      </svg>

      <div className="cache-side">
        <div className="controls cache-controls">
          <button type="button" className="btn primary" onClick={start} disabled={running !== null}>
            <T en="Load the page" ja="ページを読みこむ" />
          </button>
          <button type="button" className="btn" onClick={() => chore("close-app")} disabled={running !== null || !copies.memory}>
            <T en="Close the app" ja="アプリを閉じる" />
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => chore("clear-data")}
            disabled={running !== null || (!copies.memory && !copies.disk)}
          >
            <T en="Clear browsing data" ja="閲覧データを消す" />
          </button>
        </div>
        <p className="cache-caption" aria-live="polite">
          {running ? t({ en: "Looking…", ja: "探しています…" }) : t(caption(last))}
        </p>

        <div className="cache-history">
          <div className="cache-history-title">
            <T en="Load times, drawn to scale" ja="読みこみ時間（実際の比率で表示）" />
          </div>
          {history.length === 0 && (
            <p className="cache-history-empty">
              <T en="No loads yet." ja="まだ読みこんでいません。" />
            </p>
          )}
          <ol className="cache-bars">
            {history.map(({ n, load: h }) => {
              const share = h.ms / READ_MS.network;
              return (
                <li key={n} className={`cache-bar-row ${h.source}`}>
                  <span className="cache-bar-name">
                    <span className="cache-bar-n mono">#{n}</span> {t(SOURCE_NAME[h.source])}
                  </span>
                  <span className="cache-bar-track">
                    <motion.span
                      className="cache-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${share * 100}%` }}
                      transition={{ duration: 0.6 }}
                    />
                    {share < 0.01 && <span className="cache-bar-tiny">{t({ en: "too short to see", ja: "短すぎて見えない" })}</span>}
                  </span>
                  <span className="cache-bar-ms mono">{msText(h.ms)}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
