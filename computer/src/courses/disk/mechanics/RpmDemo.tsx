import { useEffect, useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { T, useT } from "../../../i18n";
import { averageWaitMs, RPMS, turnMs, waitMs, type Rpm } from "./disk";
import { fmtMs, polar, SLOW, wedge } from "./svg";

const DISK = { x: 150, y: 150, r: 132 } as const;
const HEAD_DEG = 0;
const SECTOR_DEG = 24;
const CHART = { x0: 40, x1: 610, maxMs: 12, top: 34, rows: 7 } as const;
const chartX = (ms: number) => CHART.x0 + ((CHART.x1 - CHART.x0) * ms) / CHART.maxMs;
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

type Waiting = { readonly sectorDeg: number; readonly startMs: number; readonly waitMs: number };

export function RpmDemo() {
  const t = useT();
  const reduce = useReducedMotion();
  const [rpm, setRpm] = useState<Rpm>(7200);
  const [sim, setSim] = useState(0);
  const [samples, setSamples] = useState<number[]>([]);
  const [waiting, setWaiting] = useState<Waiting | null>(null);

  useAnimationFrame((_, delta) => {
    if (!reduce) setSim((s) => s + Math.min(delta, 50) / SLOW);
  });

  const platterDeg = -(sim * 360) / turnMs(rpm);
  const arrived = waiting !== null && sim - waiting.startMs >= waiting.waitMs;
  useEffect(() => {
    if (!arrived || !waiting) return;
    setSamples((s) => [...s, waiting.waitMs]);
    setWaiting(null);
  }, [arrived, waiting]);

  const choose = (r: Rpm) => {
    setRpm(r);
    setSamples([]);
    setWaiting(null);
  };
  const readOne = () => {
    const gap = Math.random() * 360;
    const wait = waitMs(gap, rpm);
    if (reduce) return setSamples((s) => [...s, wait]);
    setWaiting({ sectorDeg: HEAD_DEG + gap - platterDeg, startMs: sim, waitMs: wait });
  };
  const readMany = () => setSamples((s) => [...s, ...Array.from({ length: 50 }, () => waitMs(Math.random() * 360, rpm))]);

  const avg = samples.length ? mean(samples) : null;
  const headPt = polar(DISK.x, DISK.y, DISK.r - 18, HEAD_DEG);
  const waited = waiting ? Math.min(sim - waiting.startMs, waiting.waitMs) : null;

  return (
    <>
      <div className="mech-pills" role="group" aria-label={t({ en: "Spin speed", ja: "回転数" })}>
        {RPMS.map((r) => (
          <button key={r} type="button" className={r === rpm ? "mech-pill active" : "mech-pill"} aria-pressed={r === rpm} onClick={() => choose(r)}>
            {r} RPM
          </button>
        ))}
      </div>
      <div className="mech-rpm">
        <svg viewBox="0 0 300 300" className="mech-rpm-disk" role="img" aria-label={t({ en: `Platter spinning at ${rpm} RPM`, ja: `${rpm} RPM で回るプラッタ` })}>
          <circle cx={DISK.x} cy={DISK.y} r={DISK.r} fill="#aeb8ca" stroke="#6b7489" strokeWidth={2} />
          <g transform={`rotate(${platterDeg} ${DISK.x} ${DISK.y})`}>
            {Array.from({ length: 15 }, (_, k) => (
              <path key={k} d={wedge(DISK.x, DISK.y, DISK.r - 34, DISK.r - 4, k * SECTOR_DEG + 0.8, (k + 1) * SECTOR_DEG - 0.8)} fill={k % 2 ? "#c3cbd9" : "#d2d9e4"} />
            ))}
            {waiting && <path d={wedge(DISK.x, DISK.y, DISK.r - 34, DISK.r - 4, waiting.sectorDeg, waiting.sectorDeg + SECTOR_DEG)} fill="var(--warn)" />}
          </g>
          <circle cx={DISK.x} cy={DISK.y} r={40} fill="#8a94a8" stroke="#5f687c" strokeWidth={2} />
          <path d={`M${headPt.x + 4} ${headPt.y} L300 ${headPt.y - 10} L300 ${headPt.y + 10} Z`} fill="#8a94a8" stroke="#5f687c" />
          <rect x={headPt.x - 8} y={headPt.y - 6} width={16} height={12} rx={2} fill="#1f2433" stroke={waiting ? "var(--accent)" : "#e2b34d"} strokeWidth={2} />
          <text x={DISK.x} y={DISK.y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1f2433">
            {rpm}
          </text>
        </svg>
        <div className="mech-rpm-side">
          <dl className="mech-big">
            <div>
              <dt>
                <T en="One turn" ja="1回転" />
              </dt>
              <dd>{fmtMs(turnMs(rpm))}</dd>
            </div>
            <div>
              <dt>
                <T en="Average wait, half a turn" ja="平均の待ち時間（半回転）" />
              </dt>
              <dd className="accent">{fmtMs(averageWaitMs(rpm))}</dd>
            </div>
          </dl>
          <div className="controls">
            <button type="button" className="btn primary" onClick={readOne} disabled={waiting !== null}>
              <T en="Read a random sector" ja="ランダムなセクタを読む" />
            </button>
            <button type="button" className="btn" onClick={readMany}>
              <T en="Read 50 more at once" ja="さらに50個を一度に読む" />
            </button>
          </div>
          <p className="mech-status" aria-live="polite">
            {waited !== null
              ? t({ en: `Waiting for the orange sector: ${fmtMs(waited)}`, ja: `オレンジのセクタを待っています：${fmtMs(waited)}` })
              : avg !== null
                ? t({
                    en: `Average of ${samples.length} ${samples.length === 1 ? "read" : "reads"}: ${fmtMs(avg)}`,
                    ja: `${samples.length}回の読み出しの平均：${fmtMs(avg)}`,
                  })
                : t({ en: "Read a few sectors and watch the average.", ja: "いくつかのセクタを読んで、平均を見てみましょう。" })}
          </p>
        </div>
      </div>

      <p className="mech-chart-title">
        <T en="Each dot is one wait" ja="点の1つ1つが、1回の待ち時間" />
      </p>
      <svg viewBox="0 20 640 130" width="100%" role="img" aria-label={t({ en: "Each dot is one wait for a sector", ja: "点の1つ1つが、セクタを待った時間" })}>
        <rect x={CHART.x0} y={CHART.top - 6} width={chartX(turnMs(rpm)) - CHART.x0} height={CHART.rows * 9 + 12} rx={6} fill="var(--panel-2)" />
        {samples.map((ms, i) => (
          <circle key={i} cx={chartX(ms)} cy={CHART.top + ((i * 5) % CHART.rows) * 9} r={4} fill="var(--warn)" opacity={0.75} />
        ))}
        <line x1={chartX(averageWaitMs(rpm))} x2={chartX(averageWaitMs(rpm))} y1={CHART.top - 10} y2={CHART.top + CHART.rows * 9 + 10} stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 4" />
        {avg !== null && <line x1={chartX(avg)} x2={chartX(avg)} y1={CHART.top - 10} y2={CHART.top + CHART.rows * 9 + 10} stroke="var(--text)" strokeWidth={3} />}
        <line x1={CHART.x0} x2={CHART.x1} y1={112} y2={112} stroke="var(--muted)" />
        {[0, 2, 4, 6, 8, 10, 12].map((ms) => (
          <g key={ms}>
            <line x1={chartX(ms)} x2={chartX(ms)} y1={112} y2={118} stroke="var(--muted)" />
            <text x={chartX(ms)} y={140} textAnchor="middle" fontSize={20} fill="var(--muted)" opacity={ms % 4 ? 0 : 1}>
              {ms} ms
            </text>
          </g>
        ))}
      </svg>
      <div className="mech-legend">
        <span>
          <i className="dash" /> <T en="half a turn" ja="半回転" />
        </span>
        <span>
          <i className="solid" /> <T en="your average" ja="あなたの平均" />
        </span>
        <span>
          <i className="box" /> <T en="one full turn" ja="1回転ぶん" />
        </span>
      </div>
    </>
  );
}
