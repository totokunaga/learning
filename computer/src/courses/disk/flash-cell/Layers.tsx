import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";

type Milestone = { layers: number; when: Bi };

const MILESTONES: readonly Milestone[] = [
  { layers: 1, when: { en: "Planar NAND, before 3D", ja: "3D以前の平面のNAND" } },
  { layers: 24, when: { en: "2013, Samsung, the first 3D NAND sold", ja: "2013年、Samsung、初めて売られた3D NAND" } },
  { layers: 64, when: { en: "2017, Samsung", ja: "2017年、Samsung" } },
  { layers: 286, when: { en: "2024, Samsung", ja: "2024年、Samsung" } },
  { layers: 321, when: { en: "2024, SK hynix, the first over 300 layers in mass production", ja: "2024年、SK hynix、量産で初めて300層をこえた" } },
];

const PILLARS = 6;
const X0 = 60;
const STACK_W = 260;
const TOP = 30;
const FULL = 190;
const PILLAR_X = (k: number) => X0 + 30 + k * ((STACK_W - 60) / (PILLARS - 1));

/** A magnified corner of a stack too dense to draw line by line. */
function Zoom() {
  const x = 336;
  const y = 44;
  const w = 130;
  const h = 96;
  return (
    <g>
      <rect x={PILLAR_X(PILLARS - 1) - 14} y={TOP + 6} width={28} height={20} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <line x1={PILLAR_X(PILLARS - 1) - 14} y1={TOP + 26} x2={x} y2={y + h} stroke="var(--text)" strokeOpacity={0.5} />
      <rect x={x} y={y} width={w} height={h} rx={6} fill="var(--panel)" stroke="var(--text)" strokeWidth={1.5} />
      <g fill="#64748b">
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={x + 4} y={y + 8 + i * 12.5} width={w - 8} height={7} />
        ))}
      </g>
      <rect x={x + w / 2 - 12} y={y + 4} width={24} height={h - 8} rx={5} fill="var(--accent-2)" fillOpacity={0.75} />
      <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fontSize={13} fill="var(--muted)">
        <T en="zoomed in" ja="拡大" />
      </text>
    </g>
  );
}

export function Layers() {
  const t = useT();
  const [pick, setPick] = useState(1);
  const m = MILESTONES[pick]!;
  const planar = m.layers === 1;
  const height = planar ? 14 : FULL;
  const pitch = height / m.layers;
  const drawn = Math.min(m.layers, 400);
  const bottom = TOP + FULL;

  return (
    <>
      <div className="fc-pills" role="radiogroup" aria-label={t({ en: "Layer count", ja: "層の数" })}>
        {MILESTONES.map((s, i) => (
          <button
            key={s.layers}
            type="button"
            role="radio"
            aria-checked={i === pick}
            className={i === pick ? "fc-pill active" : "fc-pill"}
            onClick={() => setPick(i)}
          >
            {t({ en: `${s.layers} ${s.layers === 1 ? "layer" : "layers"}`, ja: `${s.layers}層` })}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 480 250"
        width="100%"
        role="img"
        aria-label={t({
          en: `${m.layers} layers of cells stacked on one chip, ${m.layers * PILLARS} cells in this slice`,
          ja: `1つのチップに ${m.layers} 層のセルを積み重ねた図、この断面には ${m.layers * PILLARS} 個のセル`,
        })}
      >
        <rect x={X0 - 10} y={bottom} width={STACK_W + 20} height={16} rx={3} fill="var(--warn)" fillOpacity={0.25} />
        <text x={X0 + STACK_W / 2} y={bottom + 30} textAnchor="middle" fontSize={12} fill="var(--muted)">
          <T en="silicon wafer" ja="シリコンウエハー" />
        </text>
        <motion.g key={m.layers} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <g fill="#64748b">
            {Array.from({ length: drawn }, (_, i) => (
              <rect key={i} x={X0} y={bottom - (i + 1) * pitch} width={STACK_W} height={Math.max(pitch * 0.55, 0.4)} />
            ))}
          </g>
          <g fill="var(--accent-2)" fillOpacity={0.75}>
            {Array.from({ length: PILLARS }, (_, k) => (
              <rect key={k} x={PILLAR_X(k) - 7} y={bottom - height - 4} width={14} height={height + 4} rx={4} />
            ))}
          </g>
        </motion.g>
        {pitch < 3 && <Zoom />}
        <text x={X0} y={18} fontSize={14} fill="var(--muted)">
          {planar ? (
            <T en="one layer of cells, side by side" ja="横に並んだ1層のセル" />
          ) : (
            <T en="purple: channel holes, one cell per layer" ja="紫：チャネルの穴。1層ごとに1つのセル" />
          )}
        </text>
      </svg>
      <dl className="fc-stats">
        <div>
          <dt>
            <T en="layers" ja="層の数" />
          </dt>
          <dd data-testid="fc-layers">{m.layers}</dd>
        </div>
        <div>
          <dt>
            <T en="cells in this slice" ja="この断面にあるセル" />
          </dt>
          <dd>{(m.layers * PILLARS).toLocaleString("en")}</dd>
        </div>
        <div className="wide">
          <dt>
            <T en="when" ja="いつ" />
          </dt>
          <dd>{t(m.when)}</dd>
        </div>
      </dl>
    </>
  );
}
