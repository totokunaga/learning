import type { ReactNode } from "react";
import { motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { pathOf, project, type LonLat } from "../../components/geo";
import { useT, type Bi } from "../../i18n";
import type { Year } from "../era";
import { RIVERS } from "../gaul/rivers";
import { REGION_IDS, REGIONS, mapAt, powersAt, type Power } from "./realms";

export const POWER_COLOR: Record<Power, string> = {
  rome: "#b98cf0",
  syagrius: "#d9b8ff",
  franks: "#5b8cff",
  rhineFranks: "#9fbaff",
  visigoths: "#4ade80",
  burgundians: "#f4a261",
  alamanni: "#2dd4bf",
  bretons: "#94a3b8",
  ostrogoths: "#fb7185",
};

export const POWER_NAME: Record<Power, Bi> = {
  rome: { en: "Roman Empire", ja: "ローマ帝国" },
  syagrius: { en: "Roman realm of Syagrius", ja: "シアグリウスのローマ人の国" },
  franks: { en: "Salian Franks", ja: "サリ族のフランク人" },
  rhineFranks: { en: "Rhineland Franks", ja: "ライン地方のフランク人" },
  visigoths: { en: "Visigoths", ja: "西ゴート人" },
  burgundians: { en: "Burgundians", ja: "ブルグント人" },
  alamanni: { en: "Alamanni", ja: "アラマン人" },
  bretons: { en: "Bretons", ja: "ブルトン人" },
  ostrogoths: { en: "Ostrogoths", ja: "東ゴート人" },
};

/** Late Roman and early Frankish Gaul in a given year, each area filled with the color of whoever holds it. */
export function RealmMap({ year, label, children }: { year: Year; label: Bi; children?: ReactNode }) {
  const map = mapAt(year);
  return (
    <FranceMap outline={false} label={label}>
      {REGION_IDS.map((r) => (
        <path key={r} d={pathOf(REGIONS[r])} className="rg-region" style={{ fill: POWER_COLOR[map[r]] }} />
      ))}
      {Object.values(RIVERS).map((line, k) => (
        <path key={k} d={pathOf(line, false)} className="rg-river" />
      ))}
      {children}
    </FranceMap>
  );
}

export function RealmLegend({ year }: { year: Year }) {
  const t = useT();
  return (
    <ul className="rg-legend">
      {powersAt(year).map((p) => (
        <motion.li key={p} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <i style={{ background: POWER_COLOR[p] }} />
          {t(POWER_NAME[p])}
        </motion.li>
      ))}
    </ul>
  );
}

/** A route on the march, drawn on as an arrow. */
export function MoveArrow({ line, delay = 0 }: { line: readonly LonLat[]; delay?: number }) {
  return (
    <g className="rg-move">
      <motion.path
        d={pathOf(line, false)}
        markerEnd="url(#rg-head)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, delay, ease: "easeInOut" }}
      />
    </g>
  );
}

export function ArrowHead() {
  return (
    <defs>
      <marker id="rg-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
        <path d="M 0 0 L 10 5 L 0 10 z" className="rg-head" />
      </marker>
    </defs>
  );
}

/** A pulsing battle marker. */
export function Battle({ at }: { at: LonLat }) {
  const [x, y] = project(at);
  return (
    <g className="rg-battle">
      <motion.circle
        cx={x}
        cy={y}
        r={9}
        initial={{ scale: 0.6, opacity: 1 }}
        animate={{ scale: [0.6, 1.8], opacity: [1, 0] }}
        transition={{ duration: 1.3, repeat: Infinity }}
        style={{ transformOrigin: `${x}px ${y}px` }}
      />
      <line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} />
      <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} />
    </g>
  );
}
