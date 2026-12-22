import { useState } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../i18n";
import { CLADDING_N, CORE_N, maxAxisAngleDeg, trace } from "./optics";

const START = 96;
const END = 900;
const MID = 130;
const HALF = 30;
const CLAD = 72;
const LIMIT = maxAxisAngleDeg();
const TRIP_S = 2.6;
const GAP_S = 0.4;

export function TrapLight() {
  const t = useT();
  const [angle, setAngle] = useState(4);
  const length = END - START;
  const bounces = trace(angle, length, HALF);
  const tan = Math.tan((angle * Math.PI) / 180);
  const trapped = angle <= LIMIT;

  const pts = [{ x: START, y: MID, left: 1 }];
  bounces.forEach((b, k) => pts.push({ x: START + b.x, y: MID - b.wall * HALF, left: k === 0 ? 1 : bounces[k - 1]!.left }));
  const last = bounces.at(-1);
  const rest = length - (last?.x ?? 0);
  const dir = last ? last.wall : -1;
  pts.push({ x: END, y: (last ? MID - last.wall * HALF : MID) + dir * rest * tan, left: last?.left ?? 1 });
  const end = last?.left ?? 1;

  const seg = pts.slice(1).map((p, k) => ({ from: pts[k]!, to: p, power: pts[k + 1]!.left }));
  const dist = seg.map((s) => Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y));
  const total = dist.reduce((a, b) => a + b, 0);
  const times = [0, ...dist.map((_, k) => dist.slice(0, k + 1).reduce((a, b) => a + b, 0) / total)];

  return (
    <div className="fb-trap">
      <svg viewBox={`0 0 ${END + 10} 260`} className="fb-trap-svg" role="img" aria-label={t(trapped ? { en: "The light stays in the core.", ja: "光はコアの中にとどまります。" } : { en: "The light leaks out of the core.", ja: "光がコアからもれ出ます。" })}>
        <rect x={START} y={MID - CLAD - 14} width={length} height={14} className="fb-coat" />
        <rect x={START} y={MID + CLAD} width={length} height={14} className="fb-coat" />
        <rect x={START} y={MID - CLAD} width={length} height={2 * CLAD} className="fb-clad" />
        <rect x={START} y={MID - HALF} width={length} height={2 * HALF} className="fb-core" />
        <text x={END - 8} y={MID - CLAD + 24} textAnchor="end" className="fb-label">
          {t({ en: `Cladding, n = ${CLADDING_N}`, ja: `クラッド n = ${CLADDING_N}` })}
        </text>
        <text x={END - 8} y={MID + 6} textAnchor="end" className="fb-label strong">
          {t({ en: `Core, n = ${CORE_N}`, ja: `コア n = ${CORE_N}` })}
        </text>
        <text x={END - 8} y={MID - CLAD - 20} textAnchor="end" className="fb-label">
          {t({ en: "Plastic coating", ja: "プラスチックの膜" })}
        </text>
        <rect x={6} y={MID - 18} width={START - 6} height={36} rx={6} className="fb-laser" />
        <text x={(START + 6) / 2} y={MID + 5} textAnchor="middle" className="fb-laser-text">
          {t({ en: "Laser", ja: "レーザー" })}
        </text>

        <g className="fb-light">
          {bounces.map(
            (b, k) =>
              b.lost > 0.002 &&
              b.outDeg !== null && (
                <line
                  key={k}
                  x1={START + b.x}
                  y1={MID - b.wall * HALF}
                  x2={START + b.x + (CLAD - HALF) * Math.tan((b.outDeg * Math.PI) / 180)}
                  y2={MID - b.wall * CLAD}
                  className="fb-leak"
                  style={{ opacity: Math.max(0.15, b.lost) }}
                />
              ),
          )}
          {seg.map((s, k) => (
            <line key={k} x1={s.from.x} y1={s.from.y} x2={s.to.x} y2={s.to.y} className="fb-ray" style={{ opacity: Math.max(0.06, s.power) }} />
          ))}
          <motion.g
            key={angle}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: TRIP_S, times: [0, 0.08, 0.92, 1], repeat: Infinity, repeatDelay: GAP_S }}
          >
            <motion.circle
              r={7}
              className="fb-pulse"
              initial={{ cx: START, cy: MID }}
              animate={{ cx: pts.map((p) => p.x), cy: pts.map((p) => p.y), opacity: pts.map((p) => Math.max(0.05, p.left)) }}
              transition={{ duration: TRIP_S, times, ease: "linear", repeat: Infinity, repeatDelay: GAP_S }}
            />
          </motion.g>
        </g>
        {bounces
          .filter((b) => b.lost > 0.002)
          .slice(0, 3)
          .map((b, k) => (
            <text key={k} x={START + b.x} y={MID - b.wall * (CLAD + 30) + (b.wall > 0 ? 0 : 12)} textAnchor="middle" className="fb-label bad">
              {t({ en: `${Math.round(b.lost * 100)}% leaks`, ja: `${Math.round(b.lost * 100)}%もれる` })}
            </text>
          ))}
      </svg>

      <label className="fb-slider">
        <span>
          <T en="Angle of the light to the fiber" ja="光とファイバーの角度" />
          <b className="mono">{angle.toFixed(1)}°</b>
        </span>
        <input type="range" min={0} max={16} step={0.5} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
      </label>
      <div className="fb-readout">
        <div>
          <span>
            <T en="Steepest angle that stays inside" ja="閉じこめられる最大の角度" />
          </span>
          <b className="mono">{LIMIT.toFixed(1)}°</b>
        </div>
        <div className={trapped ? "good" : "bad"}>
          <span>
            <T en="Light that reaches the right end" ja="右はしまで届く光" />
          </span>
          <b className="mono">{end >= 0.995 ? "100" : end < 0.001 ? "0" : (end * 100).toFixed(1)}%</b>
        </div>
      </div>
    </div>
  );
}
