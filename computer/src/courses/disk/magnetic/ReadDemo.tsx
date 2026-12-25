import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import type { View } from "../../../components/sceneModel";
import { T, useT } from "../../../i18n";
import { readTrack, signalAt, writeTrack, type Bit } from "./track";
import { TrackStage } from "./TrackStage";

const SECONDS_PER_REGION = 0.5;
/** Straight on, so the regions in the 3D view line up with the slots of the signal below. */
const VIEW: View = { azimuth: 0, elevation: 30, orbit: { azimuth: 40, elevation: [0, 70] } };
/** The signal's slots, one region wide each, placed under the regions of the 3D track. */
const CHART = { width: 640, x0: 60, region: 58 } as const;
const xOf = (regionUnits: number) => CHART.x0 + regionUnits * CHART.region;
const TRACE = { y: 72, amp: 36 } as const;
const DECODE_Y = 140;
/** A bit is known once the head is this far past the start of its region. */
const DECODE_LAG = 0.3;

export function ReadDemo({ written }: { written: readonly Bit[] }) {
  const t = useT();
  const reduce = useReducedMotion();
  const regions = writeTrack(written);
  const { pulses, bits } = readTrack(regions);
  const [headX, setHeadX] = useState<number | null>(null);
  const run = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => run.current?.stop(), []);

  const end = regions.length;
  const read = () => {
    run.current?.stop();
    if (reduce) return setHeadX(end);
    run.current = animate(0, end, { duration: end * SECONDS_PER_REGION, ease: "linear", onUpdate: setHeadX });
  };
  const x = headX ?? 0;
  const done = headX === end;
  const decoded = bits.map((b, i) => (x >= i + 1 + DECODE_LAG ? b : null));

  const samples = Math.round(x / 0.02);
  const trace = Array.from({ length: samples + 1 }, (_, k) => {
    const u = (k / Math.max(samples, 1)) * x;
    return `${k ? "L" : "M"}${xOf(u).toFixed(1)} ${(TRACE.y - TRACE.amp * signalAt(pulses, u)).toFixed(1)}`;
  }).join(" ");

  return (
    <>
      <TrackStage
        state={{ regions, headX: x, head: "read", flipsUpTo: x }}
        view={VIEW}
        title={{ en: "3D view of the track, with the read head", ja: "トラックと読み出しヘッドの3D図", fr: "Vue 3D de la piste, avec la tête de lecture" }}
      />
      <svg viewBox={`0 0 ${CHART.width} 160`} width="100%" role="img" aria-label={t({ en: `Read signal of the track, decoded bits ${decoded.map((b) => b ?? "?").join("")}`, ja: `トラックの読み出し信号。読み取ったビット ${decoded.map((b) => b ?? "?").join("")}`, fr: `Signal de lecture de la piste, bits décodés ${decoded.map((b) => b ?? "?").join("")}` })}>
        <text x={xOf(0)} y={TRACE.y - TRACE.amp - 14} fontSize={16} fill="var(--muted)">
          <T en="read head signal" ja="読み出しヘッドの信号" fr="signal de la tête de lecture" />
        </text>
        <line x1={xOf(0)} x2={xOf(end)} y1={TRACE.y} y2={TRACE.y} stroke="var(--line)" strokeWidth={1.5} />
        {regions.slice(1).map((_, i) => (
          <line key={i} x1={xOf(i + 1)} x2={xOf(i + 1)} y1={TRACE.y - TRACE.amp - 4} y2={TRACE.y + TRACE.amp + 4} stroke="var(--line)" strokeDasharray="3 4" />
        ))}
        {samples > 0 && <path d={trace} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinejoin="round" />}

        {decoded.map((b, i) => (
          <g key={i} opacity={b === null ? 0.25 : 1}>
            <rect x={xOf(i + 1) + 8} y={DECODE_Y - 22} width={CHART.region - 16} height={32} rx={8} fill={b === 1 ? "var(--warn)" : "var(--panel-2)"} fillOpacity={b === 1 ? 0.25 : 1} stroke={b === 1 ? "var(--warn)" : "var(--line)"} />
            <text x={xOf(i + 1.5)} y={DECODE_Y + 1} textAnchor="middle" fontSize={21} fontWeight={800} fill={b === 1 ? "var(--warn)" : "var(--text)"} className="mono">
              {b ?? "?"}
            </text>
          </g>
        ))}
      </svg>
      <div className="controls">
        <button type="button" className="btn primary" onClick={read} disabled={headX !== null && !done}>
          {done ? <T en="Read again" ja="もう一度読む" fr="Relire" /> : <T en="Read the track" ja="トラックを読む" fr="Lire la piste" />}
        </button>
      </div>
      <p className="mag-status" aria-live="polite">
        {done
          ? t({
              en: `Read ${bits.join("")}. A pulse up or down means 1, and no pulse means 0, so these are the bits that were written.`,
              ja: `${bits.join("")} と読み取りました。上向きでも下向きでも、パルスがあれば1、なければ0なので、書き込んだビットと同じです。`,
              fr: `Lu : ${bits.join("")}. Une impulsion vers le haut ou vers le bas veut dire 1, et l’absence d’impulsion veut dire 0 : ce sont donc bien les bits écrits.`,
            })
          : headX === null
            ? t({ en: "Press the button to send the read head along the track.", ja: "ボタンを押して、読み出しヘッドをトラックに沿って動かしましょう。", fr: "Appuyez sur le bouton pour faire passer la tête de lecture le long de la piste." })
            : t({ en: "Reading. Watch for a pulse at each flip.", ja: "読み出し中です。反転するところでパルスが出るのを見てみましょう。", fr: "Lecture en cours. Guettez une impulsion à chaque inversion." })}
      </p>
    </>
  );
}
