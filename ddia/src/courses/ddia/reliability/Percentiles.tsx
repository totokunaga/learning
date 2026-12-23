import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../../i18n";
import { SLOW_MS, pageLoads, percentile, slowPageShare, summarize } from "./latency";

const CALLS = [1, 2, 5, 10, 20, 50, 100] as const;
const MARKS = [50, 95, 99, 99.9] as const;
type Mark = (typeof MARKS)[number];
const PAGES = 2_000;
const BARS = 200;

const W = 640;
const H = 260;
const X0 = 80;
const X1 = 628;
const Y0 = 228;
const Y1 = 16;
const MAX_MS = 1_000;
const y = (ms: number) => Y0 - (Math.min(ms, MAX_MS) / MAX_MS) * (Y0 - Y1);
const x = (share: number) => X0 + share * (X1 - X0);
const ms = (v: number) => `${Math.round(v)} ms`;
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

/** Page loads sorted from fastest to slowest, like DDIA's Figure 1-4, with the student's chosen percentile marked. */
export function Percentiles() {
  const t = useT();
  const [calls, setCalls] = useState<(typeof CALLS)[number]>(1);
  const [mark, setMark] = useState<Mark>(99);
  const s = useMemo(() => summarize(pageLoads(calls, PAGES)), [calls]);
  const bars = useMemo(() => Array.from({ length: BARS }, (_, i) => s.sorted[Math.floor(((i + 0.5) / BARS) * PAGES)]!), [s]);
  const value = percentile(s.sorted, mark);
  const bw = (X1 - X0) / BARS;

  return (
    <>
      <label className="rel-slider">
        <span>
          <T en="Backend calls per page" ja="1ページあたりのバックエンド呼び出し" /> <b className="mono">{calls}</b>
        </span>
        <input type="range" min={0} max={CALLS.length - 1} step={1} value={CALLS.indexOf(calls)} onChange={(e) => setCalls(CALLS[Number(e.target.value)]!)} />
      </label>
      <div className="rel-pills" role="radiogroup" aria-label={t({ en: "Percentile to mark", ja: "印をつけるパーセンタイル" })}>
        {MARKS.map((p) => (
          <button key={p} type="button" role="radio" aria-checked={mark === p} className={mark === p ? "rel-pill on" : "rel-pill"} onClick={() => setMark(p)}>
            p{String(p).replace(".", "")}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="rel-chart" role="img" aria-label={t({ en: `${PAGES} page loads sorted by response time. The p${mark} is ${ms(value)}.`, ja: `${PAGES}回のページ読み込みを応答時間の順に並べたもの。p${mark}は${ms(value)}です。` })}>
        {[0, 250, 500, 750, 1000].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={y(v)} y2={y(v)} className="rel-grid" />
            <text x={X0 - 6} y={y(v) + 4} textAnchor="end" className="rel-tick">
              {v === 1000 ? "1 s" : `${v} ms`}
            </text>
          </g>
        ))}
        {bars.map((v, i) => (
          <motion.rect
            key={i}
            x={X0 + i * bw + 0.3}
            width={Math.max(0.6, bw - 0.6)}
            initial={false}
            animate={{ y: y(v), height: Y0 - y(v) }}
            transition={{ duration: 0.4 }}
            className={v > SLOW_MS ? "rel-bar slow" : "rel-bar"}
          />
        ))}
        <line x1={x(mark / 100)} x2={x(mark / 100)} y1={Y1} y2={Y0} className="rel-mark" />
        <line x1={X0} x2={X1} y1={y(value)} y2={y(value)} className="rel-mark" />
        <text x={x(mark / 100) - 6} y={Math.max(Y1 + 14, y(value) - 8)} textAnchor="end" className="rel-mark-label">
          {`p${String(mark).replace(".", "")} = ${ms(value)}`}
        </text>
        <text x={X0} y={H - 6} className="rel-tick">
          {t({ en: "fastest", ja: "速い" })}
        </text>
        <text x={X1} y={H - 6} textAnchor="end" className="rel-tick">
          {t({ en: "slowest", ja: "遅い" })}
        </text>
      </svg>
      <div className="rel-readout">
        <span>
          <T en="Mean" ja="平均" /> <b className="mono">{ms(s.mean)}</b>
        </span>
        <span>
          p50 <b className="mono">{ms(s.p50)}</b>
        </span>
        <span>
          p99 <b className="mono">{ms(s.p99)}</b>
        </span>
        <span>
          p999 <b className="mono">{ms(s.p999)}</b>
        </span>
      </div>
      <p className="rel-caption">
        {t({
          en: (
            <>
              {`One backend call in 100 is slow. ${calls === 1 ? "A page that makes 1 call waits for it" : `A page that makes ${calls} calls in parallel waits for the slowest`}, so ${pct(s.slow)} of these page loads took over ${SLOW_MS} ms. The formula 1 − 0.99`}
              {calls === 1 ? null : <sup>{calls}</sup>}
              {` predicts ${pct(slowPageShare(calls))}.`}
            </>
          ),
          ja: (
            <>
              {`バックエンドの呼び出しは、100回に1回遅くなります。${calls === 1 ? "1回だけ呼ぶページは、その呼び出しを待つので、" : `${calls}回の呼び出しを同時に行うページは、いちばん遅い呼び出しを待つので、`}ページ読み込みの${pct(s.slow)}が${SLOW_MS} msを超えました。式 1 − 0.99`}
              {calls === 1 ? null : <sup>{calls}</sup>}
              {` で計算すると${pct(slowPageShare(calls))}です。`}
            </>
          ),
        })}
      </p>
      <p className="rel-note">
        <T
          en="Simplified: the backend's response times are made up, with most calls near 30 ms and 1% between 300 ms and 1 s."
          ja="この図は単純にしています。バックエンドの応答時間は作りもので、ほとんどの呼び出しは30 ms前後、1%は300 msから1秒です。"
        />
      </p>
    </>
  );
}
