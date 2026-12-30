import { motion } from "motion/react";
import { useT, type Bi } from "../../../i18n";
import { Canvas, Handle, toneColor, type Frame, type Tone } from "../../../components/viz";
import "../shared/shared.css";

export type ColumnSet = { id: string; tone: Tone; values: readonly number[]; name: Bi };

/** Probabilities as columns. The student drags the tops of one set. */
export function Columns({
  sets,
  names,
  notes,
  active,
  onDrag,
  label,
  height = 250,
  maxWidth = 460,
}: {
  sets: readonly ColumnSet[];
  names: readonly Bi[];
  /** A second line under each name. */
  notes?: readonly string[];
  /** The id of the set with handles. */
  active: string;
  onDrag: (i: number, share: number) => void;
  label: Bi;
  height?: number;
  maxWidth?: number;
}) {
  const t = useT();
  return (
    <Canvas height={height} maxWidth={maxWidth} label={label}>
      {({ w, h, narrow }) => {
        const [top, bottom] = [26, h - (notes ? 44 : 26)];
        const cell = w / names.length;
        const wide = Math.min(46, (cell * 0.78) / sets.length);
        const y = (v: number) => bottom - v * (bottom - top);
        const frame: Frame = {
          x: (v) => v,
          y,
          xInv: (px) => px,
          yInv: (px) => (bottom - px) / (bottom - top),
          left: 0,
          right: w,
          top,
          bottom,
          narrow,
          clip: "",
          path: () => "",
        };
        return (
          <>
            <line className="viz-axis" x1={0} x2={w} y1={bottom} y2={bottom} />
            {names.map((name, i) => {
              const cx = cell * (i + 0.5);
              return (
                <g key={name.en}>
                  {sets.map((s, k) => {
                    const x = cx + (k - (sets.length - 1) / 2) * (wide + 3);
                    const v = s.values[i]!;
                    return (
                      <g key={s.id}>
                        <g style={{ fill: toneColor(s.tone), fillOpacity: s.id === active ? 0.9 : 0.55 }}>
                          <motion.rect initial={false} animate={{ y: y(v), height: bottom - y(v) }} transition={{ duration: 0.12 }} x={x - wide / 2} width={wide} rx={3} />
                        </g>
                        <text className="viz-tick mx-halo" x={x} y={y(v) - (s.id === active ? 13 : 7)} textAnchor="middle" pointerEvents="none">
                          {Math.round(v * 100)}%
                        </text>
                      </g>
                    );
                  })}
                  <text x={cx} y={bottom + 18} textAnchor="middle" fontWeight={600}>
                    {t(name)}
                  </text>
                  {notes && (
                    <text className="viz-tick" x={cx} y={bottom + 35} textAnchor="middle">
                      {notes[i]}
                    </text>
                  )}
                </g>
              );
            })}
            {names.map((name, i) => {
              const k = sets.findIndex((s) => s.id === active);
              const s = sets[k]!;
              const x = cell * (i + 0.5) + (k - (sets.length - 1) / 2) * (wide + 3);
              return (
                <Handle
                  key={name.en}
                  frame={frame}
                  at={[x, s.values[i]!]}
                  step={0.02}
                  tone={s.tone}
                  label={{ en: `Probability of ${name.en}`, ja: `${name.ja}の確率` }}
                  onMove={(_, v) => onDrag(i, v)}
                />
              );
            })}
          </>
        );
      }}
    </Canvas>
  );
}
