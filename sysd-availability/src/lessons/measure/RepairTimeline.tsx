import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { fromRepair } from "../shared/availability";
import { failuresBy, hoursIn, MTBF_STEPS, MTTR_STEPS, SPAN_HOURS, stateAt, timeline } from "./repair";

const W = 600;
const H = 26;
const TICK_MS = 40;
/** The 60 days play in 12 real seconds. */
const HOURS_PER_TICK = SPAN_HOURS / (12000 / TICK_MS);

const pct = (a: number) => `${(a * 100).toFixed(a > 0.999 ? 2 : 1)}%`;
const hours = (h: number): Bi => ({ en: `${h} ${h === 1 ? "hour" : "hours"}`, ja: `${h}時間` });
const num = (h: number) => String(Math.round(h * 100) / 100);

type Row = { key: string; name: Bi; mtbf: number; mttr: number };

function Strip({ mtbf, mttr, clock }: { mtbf: number; mttr: number; clock: number }) {
  const segs = timeline(mtbf, mttr);
  const x = (h: number) => (h / SPAN_HOURS) * W;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="ms-strip" aria-hidden>
      <rect x={0} y={0} width={W} height={H} className="ms-up" />
      <g className="ms-down">
        {segs
          .filter((s) => s.state === "down")
          .map((s, i) => (
            <motion.rect key={i} x={x(s.start)} y={0} width={Math.max(1.5, x(s.end) - x(s.start))} height={H} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: i * 0.015 }} />
          ))}
      </g>
      <rect x={x(clock)} y={0} width={W - x(clock)} height={H} className="ms-future" />
      <line x1={x(clock)} x2={x(clock)} y1={0} y2={H} className="ms-playhead" />
    </svg>
  );
}

export function RepairTimeline() {
  const t = useT();
  const reduce = useReducedMotion();
  const [bi, setBi] = useState(3);
  const [ri, setRi] = useState(4);
  const [clock, setClock] = useState(0);
  const [running, setRunning] = useState(!reduce);
  useTicker(running, TICK_MS, () => setClock((c) => (c + HOURS_PER_TICK) % SPAN_HOURS));

  const mtbf = MTBF_STEPS[bi]!;
  const mttr = MTTR_STEPS[ri]!;
  const rows: readonly Row[] = [
    { key: "now", name: { en: "Your server", ja: "あなたのサーバー" }, mtbf, mttr },
    { key: "fast", name: { en: "Repair twice as fast", ja: "修理を2倍速くする" }, mtbf, mttr: mttr / 2 },
    { key: "rare", name: { en: "Fail half as often", ja: "故障を半分に減らす" }, mtbf: mtbf * 2, mttr },
  ];
  const better = fromRepair(mtbf, mttr / 2);

  return (
    <>
      <div className="ms-sliders">
        <label className="ms-slider">
          <span>
            <T en="Mean time between failures (MTBF)" ja="平均故障間隔（MTBF）" /> <b className="mono">{t(hours(mtbf))}</b>
          </span>
          <input type="range" min={0} max={MTBF_STEPS.length - 1} value={bi} onChange={(e) => setBi(Number(e.target.value))} aria-valuetext={t(hours(mtbf))} />
        </label>
        <label className="ms-slider">
          <span>
            <T en="Mean time to repair (MTTR)" ja="平均修復時間（MTTR）" /> <b className="mono">{t(hours(mttr))}</b>
          </span>
          <input type="range" min={0} max={MTTR_STEPS.length - 1} value={ri} onChange={(e) => setRi(Number(e.target.value))} aria-valuetext={t(hours(mttr))} />
        </label>
      </div>

      <div className="ms-formula mono" aria-live="polite">
        <span>MTBF ÷ (MTBF + MTTR) =</span>{" "}
        <span>
          {num(mtbf)} ÷ ({num(mtbf)} + {num(mttr)}) =
        </span>{" "}
        <motion.b key={`${mtbf}-${mttr}`} initial={{ scale: 1.3, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
          {pct(fromRepair(mtbf, mttr))}
        </motion.b>
      </div>

      <div className="ms-rows">
        {rows.map((r) => {
          const segs = timeline(r.mtbf, r.mttr);
          const down = stateAt(segs, clock) === "down";
          const failures = failuresBy(segs, SPAN_HOURS);
          const downHours = hours(Number(num(hoursIn(segs, "down", SPAN_HOURS))));
          return (
            <div key={r.key} className={`ms-row ${r.key}`}>
              <div className="ms-row-head">
                <span className={down ? "ms-light down" : "ms-light"} aria-hidden />
                <b>{t(r.name)}</b>
                <span className="ms-row-params mono">
                  {num(r.mtbf)} h / {num(r.mttr)} h
                </span>
                <span className="ms-row-value mono" data-testid={`ms-${r.key}`}>
                  {pct(fromRepair(r.mtbf, r.mttr))}
                </span>
              </div>
              <Strip mtbf={r.mtbf} mttr={r.mttr} clock={clock} />
              <div className="ms-row-foot">
                <T
                  en={`${failures} ${failures === 1 ? "failure" : "failures"} in 60 days, ${downHours.en} down in total`}
                  ja={`60日間で故障${failures}回、停止時間は合計${downHours.ja}`}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="ms-axis mono" aria-hidden>
        {[0, 15, 30, 45, 60].map((d) => (
          <span key={d}>{t({ en: `day ${d}`, ja: `${d}日目` })}</span>
        ))}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRunning((r) => !r)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play the 60 days" ja="60日間を再生" />}
        </button>
      </div>
      <p className="ms-caption">
        <T
          en={`Repairing twice as fast and failing half as often both give ${pct(better)}. Faster repair keeps the same number of failures, each one shorter. Rarer failures keep each repair just as long, but there are about half as many.`}
          ja={`修理を2倍速くしても、故障を半分に減らしても、可用性はどちらも${pct(better)}です。修理を速くすると、故障の回数はそのままで、1回ごとの停止が短くなります。故障を減らすと、1回の修理の長さはそのままで、故障の回数が約半分になります。`}
        />
      </p>
    </>
  );
}
