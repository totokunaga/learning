import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { useT, type Bi } from "../../i18n";
import { LANDS, RIVERS } from "../medieval-map/coast";
import { svgPath, type Ring } from "../medieval-map/geometry";
import { EUROPE, projectEurope, viewBoxOf, type View } from "./europe";

export const pathOfRings = (rings: readonly Ring[]) => svgPath(rings.map((r) => r.map(projectEurope)));

const LAND = pathOfRings(LANDS);
const RIVER_PATH = svgPath(Object.values(RIVERS).map((r) => r.map(projectEurope)), false);
const EUROPE_WIDTH = Number(viewBoxOf(EUROPE).split(" ")[2]);

/** How much bigger the map draws in `view` than in the whole-Europe view, for keeping text one size. */
export const zoomOf = (view: View) => EUROPE_WIDTH / Number(viewBoxOf(view).split(" ")[2]);

/**
 * Western Europe in the Middle Ages. Children draw in `projectEurope` coordinates.
 * `clipped` children are cut to the coastline, so territories can be rough rings that run out to sea.
 */
export function EuropeMap({
  label,
  view = EUROPE,
  clipped,
  children,
}: {
  label: Bi;
  view?: View;
  clipped?: ReactNode;
  children?: ReactNode;
}) {
  const t = useT();
  const clip = `ch-land-${useId().replace(/:/g, "")}`;
  return (
    <motion.svg
      className="ch-map"
      role="img"
      aria-label={t(label)}
      initial={false}
      animate={{ viewBox: viewBoxOf(view) }}
      transition={{ duration: 1.2, ease: "easeInOut" }}
      viewBox={viewBoxOf(view)}
    >
      <defs>
        <clipPath id={clip}>
          <path d={LAND} />
        </clipPath>
      </defs>
      <rect x={-50} y={-50} width={EUROPE_WIDTH + 100} height={600} className="ch-sea" />
      <path className="ch-land" d={LAND} />
      <g clipPath={`url(#${clip})`}>
        {clipped}
        <path className="ch-river" d={RIVER_PATH} />
      </g>
      <path className="ch-coast" d={LAND} />
      {children}
    </motion.svg>
  );
}

/** A labeled dot for a place, sized for the current zoom. */
export function Pin({
  at,
  name,
  zoom,
  tone = "plain",
  anchor = "start",
}: {
  at: readonly [number, number];
  name: string;
  zoom: number;
  tone?: "plain" | "hot";
  anchor?: "start" | "end";
}) {
  const [x, y] = at;
  const r = 3 / zoom;
  return (
    <g className={`ch-pin ${tone}`}>
      <circle cx={x} cy={y} r={r} />
      <text x={anchor === "start" ? x + r * 2 : x - r * 2} y={y + r} fontSize={10 / zoom} textAnchor={anchor} strokeWidth={2.5 / zoom}>
        {name}
      </text>
    </g>
  );
}
