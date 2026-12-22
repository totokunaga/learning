import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { goodShare, judge, LIMITS, RESPONSES, tally, type Verdict } from "./latency";
import { useNarrow } from "./useNarrow";

const LEFT = 52;
const PLOT_TOP = 22;
const PLOT_BOTTOM = 212;
const MIN_MS = 50;
const MAX_MS = 6000;

/** Log scale, so 100 ms and 5 s both fit. */
const yOf = (ms: number) =>
  PLOT_BOTTOM - ((Math.log10(ms) - Math.log10(MIN_MS)) / (Math.log10(MAX_MS) - Math.log10(MIN_MS))) * (PLOT_BOTTOM - PLOT_TOP);

const GRID: readonly { ms: number; label: string }[] = [
  { ms: 100, label: "100 ms" },
  { ms: 300, label: "300 ms" },
  { ms: 1000, label: "1 s" },
  { ms: 3000, label: "3 s" },
];

const limitText = (ms: number): Bi =>
  ms === Infinity ? { en: "no limit", ja: "制限なし" } : { en: ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`, ja: ms >= 1000 ? `${ms / 1000} s` : `${ms} ms` };

const VERDICT_TEXT: Record<Verdict, Bi> = {
  good: { en: "good", ja: "成功" },
  slow: { en: "too slow", ja: "遅すぎる" },
  error: { en: "error", ja: "エラー" },
};

const pct = (a: number) => `${Math.round(a * 1000) / 10}%`;

export function LatencyLimit() {
  const t = useT();
  const W = useNarrow() ? 360 : 640;
  const STEP = (W - LEFT - 6) / RESPONSES.length;
  const gap = STEP > 10 ? 4 : 2;
  const [index, setIndex] = useState(LIMITS.length - 1);
  const limit = LIMITS[index]!;
  const counts = tally(RESPONSES, limit);
  const share = goodShare(RESPONSES, limit);
  const lineY = limit === Infinity ? PLOT_TOP - 8 : yOf(limit);

  return (
    <>
      <svg viewBox={`0 0 ${W} 236`} className="wi-latency" role="img" aria-label={t({ en: `40 responses. ${counts.good} good, ${counts.slow} too slow, ${counts.error} errors.`, ja: `40個のレスポンス。成功${counts.good}個、遅すぎる${counts.slow}個、エラー${counts.error}個。` })}>
        {GRID.map((g) => (
          <g key={g.ms}>
            <line x1={LEFT} x2={W - 4} y1={yOf(g.ms)} y2={yOf(g.ms)} className="wi-grid" />
            <text x={LEFT - 6} y={yOf(g.ms) + 4} textAnchor="end" className="wi-axis">
              {g.label}
            </text>
          </g>
        ))}
        {RESPONSES.map((r, i) => {
          const x = LEFT + i * STEP + gap / 2;
          const verdict = judge(r, limit);
          const top = r.kind === "error" ? PLOT_TOP : yOf(r.ms);
          return (
            <g key={i} className={`wi-bar ${verdict}`}>
              <motion.rect
                x={x}
                width={STEP - gap}
                rx={2}
                initial={{ y: PLOT_BOTTOM, height: 0 }}
                animate={{ y: top, height: PLOT_BOTTOM - top }}
                transition={{ delay: i * 0.025, type: "spring", stiffness: 140, damping: 18 }}
              />
              {r.kind === "error" && (
                <text x={x + (STEP - gap) / 2} y={PLOT_TOP + 12} textAnchor="middle" className="wi-bar-x">
                  ✕
                </text>
              )}
            </g>
          );
        })}
        <line x1={LEFT} x2={W - 4} y1={PLOT_BOTTOM} y2={PLOT_BOTTOM} className="wi-base" />
        <text x={4} y={230} className="wi-axis">
          {t({ en: "40 requests in one minute, in the order they came", ja: "1分間の40個のリクエスト（来た順）" })}
        </text>
        <motion.g initial={false} animate={{ y: lineY, opacity: limit === Infinity ? 0 : 1 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
          <line x1={LEFT} x2={W - 4} y1={0} y2={0} className="wi-limit" />
          <text x={W - 6} y={-5} textAnchor="end" className="wi-limit-label">
            {t({ en: `limit ${limitText(limit).en}`, ja: `制限 ${limitText(limit).ja}` })}
          </text>
        </motion.g>
      </svg>

      <label className="wi-slider">
        <span>
          {limit === Infinity ? (
            <T en="Any answer counts as good, however slow it is." ja="どんなに遅くても、答えが返ってくれば成功とみなします。" />
          ) : (
            <T
              en={<>A request counts as good if its answer comes back within <b className="mono">{limitText(limit).en}</b>.</>}
              ja={<>答えが <b className="mono">{limitText(limit).ja}</b> 以内に返ってきたリクエストを、成功とみなします。</>}
            />
          )}
        </span>
        <input
          type="range"
          min={0}
          max={LIMITS.length - 1}
          step={1}
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
          aria-valuetext={t(limitText(limit))}
        />
      </label>

      <div className="wi-verdicts">
        {(["good", "slow", "error"] as const).map((v) => (
          <span key={v} className={`wi-verdict ${v}`}>
            {t(VERDICT_TEXT[v])} <b>{counts[v]}</b>
          </span>
        ))}
        <span className="wi-share">
          <T en="Counts as up:" ja="動いていたとみなす割合:" /> <b data-testid="wi-share">{pct(share)}</b>
        </span>
      </div>
      <p className="wi-caption" aria-live="polite">
        {limit === Infinity
          ? t({
              en: `With no time limit, only the 2 errors count as failures, so this minute is ${pct(share)} available. Now drag the slider to the left.`,
              ja: `時間の制限がなければ、失敗になるのはエラーの2個だけです。この1分間の可用性は${pct(share)}です。スライダーを左に動かしてみましょう。`,
            })
          : t({
              en: `With a ${limitText(limit).en} limit, ${counts.good} of 40 requests count as good, so the same minute is ${pct(share)} available.`,
              ja: `制限を${limitText(limit).ja}にすると、40個のうち成功とみなされるのは${counts.good}個です。同じ1分間なのに、可用性は${pct(share)}になります。`,
            })}
      </p>
    </>
  );
}
