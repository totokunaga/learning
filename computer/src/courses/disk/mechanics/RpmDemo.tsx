import { useEffect, useState } from "react";
import { useAnimationFrame } from "motion/react";
import { Scene3D, useStill } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT } from "../../../i18n";
import { averageWaitMs, RPMS, turnMs, waitMs, type Rpm } from "./disk";
import { buildRpm, HEAD_DEG } from "./rpmScene";
import { fmtMs, SLOW } from "./time";

const VIEW: View = { azimuth: 0, elevation: 58, orbit: { azimuth: 40, elevation: [25, 88] } };
const CHART = { x0: 40, x1: 610, maxMs: 12, top: 34, rows: 7 } as const;
const chartX = (ms: number) => CHART.x0 + ((CHART.x1 - CHART.x0) * ms) / CHART.maxMs;
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

type Waiting = { readonly sectorDeg: number; readonly startMs: number; readonly waitMs: number };

export function RpmDemo() {
  const t = useT();
  const reduce = useStill();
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
  const waited = waiting ? Math.min(sim - waiting.startMs, waiting.waitMs) : null;

  return (
    <>
      <div className="mech-pills" role="group" aria-label={t({ en: "Spin speed", ja: "回転数", fr: "Vitesse de rotation" })}>
        {RPMS.map((r) => (
          <button key={r} type="button" className={r === rpm ? "mech-pill active" : "mech-pill"} aria-pressed={r === rpm} onClick={() => choose(r)}>
            {r} RPM
          </button>
        ))}
      </div>
      <div className="mech-rpm">
        <div className="mech-rpm-disk">
          <Scene3D
            build={buildRpm}
            state={{ platterDeg, waitingDeg: waiting?.sectorDeg ?? null }}
            view={VIEW}
            aspect={1}
            title={{ en: `3D view of a platter spinning at ${rpm} RPM, with the head over its outer ring`, ja: `${rpm} RPM で回るプラッタと、外側の輪の上にあるヘッドの3D図`, fr: `Vue 3D d’un plateau qui tourne à ${rpm} RPM, avec la tête au-dessus de son anneau extérieur` }}
            labels={{ rpm }}
          />
        </div>
        <div className="mech-rpm-side">
          <dl className="mech-big">
            <div>
              <dt>
                <T en="One turn" ja="1回転" fr="Un tour" />
              </dt>
              <dd>{fmtMs(turnMs(rpm))}</dd>
            </div>
            <div>
              <dt>
                <T en="Average wait, half a turn" ja="平均の待ち時間（半回転）" fr="Attente moyenne, un demi-tour" />
              </dt>
              <dd className="accent">{fmtMs(averageWaitMs(rpm))}</dd>
            </div>
          </dl>
          <div className="controls">
            <button type="button" className="btn primary" onClick={readOne} disabled={waiting !== null}>
              <T en="Read a random sector" ja="ランダムなセクタを読む" fr="Lire un secteur au hasard" />
            </button>
            <button type="button" className="btn" onClick={readMany}>
              <T en="Read 50 more at once" ja="さらに50個を一度に読む" fr="Lire 50 de plus d’un coup" />
            </button>
          </div>
          <p className="mech-status" aria-live="polite">
            {waited !== null
              ? t({ en: `Waiting for the marked sector: ${fmtMs(waited)}`, ja: `色のついたセクタを待っています：${fmtMs(waited)}`, fr: `Attente du secteur marqué : ${fmtMs(waited).replace(".", ",")}` })
              : avg !== null
                ? t({
                    en: `Average of ${samples.length} ${samples.length === 1 ? "read" : "reads"}: ${fmtMs(avg)}`,
                    ja: `${samples.length}回の読み出しの平均：${fmtMs(avg)}`,
                    fr: `Moyenne sur ${samples.length} ${samples.length === 1 ? "lecture" : "lectures"} : ${fmtMs(avg).replace(".", ",")}`,
                  })
                : t({ en: "Read a few sectors and watch the average.", ja: "いくつかのセクタを読んで、平均を見てみましょう。", fr: "Lisez quelques secteurs et observez la moyenne." })}
          </p>
        </div>
      </div>

      <p className="mech-chart-title">
        <T en="Each dot is one wait" ja="点の1つ1つが、1回の待ち時間" fr="Chaque point est une attente" />
      </p>
      <svg viewBox="0 20 640 130" width="100%" role="img" aria-label={t({ en: "Each dot is one wait for a sector", ja: "点の1つ1つが、セクタを待った時間", fr: "Chaque point est l’attente d’un secteur" })}>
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
          <i className="dash" /> <T en="half a turn" ja="半回転" fr="un demi-tour" />
        </span>
        <span>
          <i className="solid" /> <T en="your average" ja="あなたの平均" fr="votre moyenne" />
        </span>
        <span>
          <i className="box" /> <T en="one full turn" ja="1回転ぶん" fr="un tour complet" />
        </span>
      </div>
    </>
  );
}
