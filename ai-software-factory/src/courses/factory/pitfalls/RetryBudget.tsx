import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { useNarrow } from "../../../components/useNarrow";
import { finishedBy, gainOf, MAX_CAP, outcome, type Budget } from "./budget";

const STUCK_SHARE = 0.2;
const PLOT_H = 190;
const TOP = 26;
const LEFT = 42;
const RIGHT = 10;
const BOTTOM = 40;
const SPRING = { type: "spring", stiffness: 200, damping: 28 } as const;

const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits).replace(/\.0$/, "")}%`;
const points = (x: number) => (x * 100).toFixed(1).replace(/\.0$/, "");
const usd = (x: number) => `$${x.toFixed(2)}`;

type Slider = { key: "chance" | "cost" | "cap"; min: number; max: number; step: number; name: Bi; show: (v: number) => Bi };
const SLIDERS: readonly Slider[] = [
  { key: "chance", min: 0.1, max: 0.9, step: 0.05, name: { en: "Chance that one attempt passes", ja: "1回の試行で合格する確率" }, show: (v) => ({ en: pct(v, 0), ja: pct(v, 0) }) },
  { key: "cost", min: 1, max: 20, step: 1, name: { en: "Cost of one attempt", ja: "1回の試行の料金" }, show: (v) => ({ en: `$${v}`, ja: `${v}ドル` }) },
  { key: "cap", min: 1, max: MAX_CAP, step: 1, name: { en: "Attempts allowed", ja: "試行の上限" }, show: (v) => ({ en: `${v}`, ja: `${v}回` }) },
];

function story(b: Budget): Bi {
  const last = points(gainOf(b, b.cap));
  const next = points(gainOf(b, b.cap + 1));
  const now: Bi = {
    en: `Attempt ${b.cap} finishes ${last} more orders in every 100. One more attempt would add ${next}.`,
    ja: `${b.cap}回目の試行で、100件のうち${last}件が新しく完成します。もう1回やり直せるようにしても、増えるのは${next}件です。`,
  };
  if (b.stuck === 0) return now;
  const n = Math.round(b.stuck * 100);
  return {
    en: `${now.en} But ${n} of the 100 can never pass, and each of those uses all ${b.cap} attempts, which costs $${b.cost * b.cap}.`,
    ja: `${now.ja}しかし、100件のうち${n}件は何度やっても合格しません。そのため、その1件ごとに上限の${b.cap}回まで試し、${b.cost * b.cap}ドルを使ってしまいます。`,
  };
}

export function RetryBudget() {
  const t = useT();
  const narrow = useNarrow();
  const W = narrow ? 340 : 620;
  const [b, setB] = useState<Budget>({ chance: 0.5, cost: 10, cap: 3, stuck: 0 });
  const o = outcome(b);
  const slot = (W - LEFT - RIGHT) / MAX_CAP;
  const bar = Math.min(24, slot - 8);
  const x = (n: number) => LEFT + (n - 1) * slot + (slot - bar) / 2;
  const y = (share: number) => TOP + (1 - share) * PLOT_H;

  const readouts: readonly { name: Bi; value: string }[] = [
    { name: { en: "Chance of finishing", ja: "完成する確率" }, value: pct(o.finished) },
    { name: { en: "Average cost of an order", ja: "1件あたりの平均料金" }, value: usd(o.costPerOrder) },
    { name: { en: "Cost of each finished order", ja: "完成した1件あたりの料金" }, value: usd(o.costPerFinished) },
  ];

  return (
    <div className="pit-budget">
      <div className="pit-sliders">
        {SLIDERS.map((s) => (
          <label key={s.key} className="pit-slider">
            <span className="pit-slider-name">
              {t(s.name)} <strong>{t(s.show(b[s.key]))}</strong>
            </span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={b[s.key]} onChange={(e) => setB({ ...b, [s.key]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <button type="button" role="switch" aria-checked={b.stuck > 0} className={b.stuck > 0 ? "pit-stuck on" : "pit-stuck"} onClick={() => setB({ ...b, stuck: b.stuck > 0 ? 0 : STUCK_SHARE })}>
        <span className="pit-box" aria-hidden>
          {b.stuck > 0 ? "✓" : ""}
        </span>
        <T en="1 order in 5 has a wrong spec, so no attempt can pass" ja="5件に1件は仕様が間違っていて、何度やっても合格しない" />
      </button>

      <div className="pit-chart-title">
        <T en="Orders finished after each attempt" ja="それぞれの試行のあとで完成している割合" />
      </div>
      <svg viewBox={`0 0 ${W} ${TOP + PLOT_H + BOTTOM}`} className="pit-chart" role="img" aria-label={t(story(b))}>
        {[0, 0.25, 0.5, 0.75, 1].map((s) => (
          <g key={s}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(s)} y2={y(s)} className="pit-grid" />
            <text x={LEFT - 6} y={y(s) + 4} textAnchor="end" className="pit-tick">
              {pct(s, 0)}
            </text>
          </g>
        ))}
        {b.stuck > 0 && (
          <g>
            <line x1={LEFT} x2={W - RIGHT} y1={y(1 - b.stuck)} y2={y(1 - b.stuck)} className="pit-ceiling" />
            <text x={LEFT + 4} y={y(1 - b.stuck) - 6} className="pit-ceiling-label">
              {t({ en: `no more than ${pct(1 - b.stuck, 0)}`, ja: `${pct(1 - b.stuck, 0)}が限界` })}
            </text>
          </g>
        )}
        {Array.from({ length: MAX_CAP }, (_, i) => i + 1).map((n) => {
          const before = finishedBy(b, n - 1);
          const total = finishedBy(b, n);
          const labelled = n === b.cap || (n === b.cap + 1 && !narrow);
          return (
            <g key={n} className={n <= b.cap ? "pit-col" : "pit-col beyond"}>
              <title>{t({ en: `Attempt ${n}: ${pct(total)} finished, ${points(total - before)} points more than before`, ja: `${n}回目：${pct(total)}が完成（前より${points(total - before)}ポイント増）` })}</title>
              <rect x={LEFT + (n - 1) * slot} y={TOP} width={slot} height={PLOT_H} fill="transparent" />
              <motion.rect className="pit-old" initial={false} animate={{ y: y(before), height: before * PLOT_H }} transition={SPRING} x={x(n)} width={bar} />
              <motion.rect className="pit-new" initial={false} animate={{ y: y(total), height: Math.max(0, (total - before) * PLOT_H - (before > 0 ? 2 : 0)) }} transition={SPRING} x={x(n)} width={bar} rx="3" />
              {labelled && (
                <text x={x(n) + bar / 2} y={y(total) - 6} textAnchor="middle" className="pit-value">
                  +{points(total - before)}
                </text>
              )}
              <text x={x(n) + bar / 2} y={TOP + PLOT_H + 16} textAnchor="middle" className="pit-tick">
                {n}
              </text>
            </g>
          );
        })}
        {b.cap < MAX_CAP && <line x1={LEFT + b.cap * slot} x2={LEFT + b.cap * slot} y1={TOP - 8} y2={TOP + PLOT_H} className="pit-cap" />}
        <text x={LEFT + (W - LEFT - RIGHT) / 2} y={TOP + PLOT_H + 34} textAnchor="middle" className="pit-tick">
          {t({ en: "attempt number", ja: "何回目の試行か" })}
        </text>
      </svg>
      <div className="pit-legend" aria-hidden>
        <span>
          <i className="old" />
          <T en="finished earlier" ja="それまでに完成" />
        </span>
        <span>
          <i className="new" />
          <T en="added by this attempt" ja="この試行で完成" />
        </span>
        <span>
          <i className="cap" />
          <T en="your limit" ja="設定した上限" />
        </span>
      </div>

      <div className="pit-readouts">
        {readouts.map((r) => (
          <div key={r.name.en} className="pit-readout">
            <span className="pit-readout-name">{t(r.name)}</span>
            <span className="pit-readout-value">{r.value}</span>
          </div>
        ))}
      </div>
      <p className="pit-caption" aria-live="polite">
        {t(story(b))}
      </p>
    </div>
  );
}
