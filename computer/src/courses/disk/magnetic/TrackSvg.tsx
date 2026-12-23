import { motion } from "motion/react";
import { T } from "../../../i18n";
import type { Pole } from "./track";

export const REGION_W = 60;
export const X0 = 50;
export const TRACK = { top: 140, mid: 170, bottom: 200 } as const;
export const xOf = (regionUnits: number) => X0 + regionUnits * REGION_W;

const NORTH = "#f87171";
const SOUTH = "#38bdf8";

/** One region of the magnetic film: north half red, south half blue, arrow pointing from south to north. */
function Region({ pole, i, lead }: { pole: Pole; i: number; lead: boolean }) {
  const x = xOf(i);
  const up = pole === "up";
  return (
    <g opacity={lead ? 0.6 : 1}>
      <rect x={x} y={TRACK.top} width={REGION_W} height={TRACK.mid - TRACK.top} fill={up ? NORTH : SOUTH} style={{ transition: "fill .3s" }} />
      <rect x={x} y={TRACK.mid} width={REGION_W} height={TRACK.bottom - TRACK.mid} fill={up ? SOUTH : NORTH} style={{ transition: "fill .3s" }} />
      <motion.g initial={false} animate={{ rotate: up ? 0 : 180 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
        <path d={`M${x + 30} ${TRACK.top + 6} l-11 15 h7 v33 h8 v-33 h7 Z`} fill="#0b1020" />
      </motion.g>
      <text x={x + 52} y={TRACK.top + 13} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0b1020">
        {up ? "N" : "S"}
      </text>
      <text x={x + 52} y={TRACK.bottom - 4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0b1020">
        {up ? "S" : "N"}
      </text>
      <rect x={x} y={TRACK.top} width={REGION_W} height={TRACK.bottom - TRACK.top} fill="none" stroke="#0b1020" strokeOpacity={0.5} />
    </g>
  );
}

/** A side view of one track: the regions of magnetic film on the platter, with flips marked. */
export function TrackStrip({ regions, flipsUpTo = Infinity }: { regions: readonly Pole[]; flipsUpTo?: number }) {
  return (
    <g>
      <rect x={X0 - 10} y={TRACK.top - 6} width={regions.length * REGION_W + 20} height={6} fill="#475569" />
      {regions.map((pole, i) => (
        <Region key={i} pole={pole} i={i} lead={i === 0} />
      ))}
      {regions.map((pole, i) =>
        i > 0 && pole !== regions[i - 1] && i <= flipsUpTo ? (
          <motion.rect key={`f${i}`} x={xOf(i) - 3} y={TRACK.top - 10} width={6} height={TRACK.bottom - TRACK.top + 20} rx={3} fill="var(--warn)" initial={{ opacity: 0 }} animate={{ opacity: 0.95 }} />
        ) : null,
      )}
      <rect x={X0 - 10} y={TRACK.bottom} width={regions.length * REGION_W + 20} height={22} fill="#64748b" />
      <text x={X0 + (regions.length * REGION_W) / 2} y={TRACK.bottom + 17} textAnchor="middle" fontSize={16} fill="#0b1020">
        <T en="platter: aluminum or glass" ja="プラッタ：アルミニウムかガラス" />
      </text>
      <text x={xOf(0.5)} y={TRACK.top - 14} textAnchor="middle" fontSize={15} fill="var(--muted)">
        <T en="start" ja="開始" />
      </text>
    </g>
  );
}

const VIEW_W = 640;
/** Half the width of the longest head label (7 Japanese characters at 17px), plus a few pixels. */
const LABEL_MARGIN = 64;

/** A head flying over the track. Its center is at `x` in region units. */
export function Head({ x, kind, field }: { x: number; kind: "write" | "read"; field?: Pole }) {
  const cx = xOf(x);
  const color = kind === "write" ? "var(--warn)" : "var(--accent)";
  return (
    <g>
      <rect x={cx - 24} y={58} width={48} height={50} rx={6} fill="#1f2433" stroke={color} strokeWidth={2} />
      {kind === "write" ? (
        [0, 1, 2, 3].map((k) => <line key={k} x1={cx - 16} x2={cx + 16} y1={68 + k * 9} y2={72 + k * 9} stroke="#c97b3f" strokeWidth={3} />)
      ) : (
        <rect x={cx - 6} y={70} width={12} height={26} rx={2} fill={color} opacity={0.7} />
      )}
      <path d={`M${cx - 6} 108 L${cx + 6} 108 L${cx + 3} 126 L${cx - 3} 126 Z`} fill={color} />
      <text x={Math.min(Math.max(cx, LABEL_MARGIN), VIEW_W - LABEL_MARGIN)} y={48} textAnchor="middle" fontSize={17} fontWeight={700} fill={color}>
        {kind === "write" ? <T en="write head" ja="書き込みヘッド" /> : <T en="read head" ja="読み出しヘッド" />}
      </text>
      {field && (
        <path
          d={field === "up" ? `M${cx - 7} 137 l7 -8 l7 8` : `M${cx - 7} 128 l7 8 l7 -8`}
          stroke={color}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
