import { useId, type ReactNode } from "react";
import { FranceMap } from "../../components/FranceMap";
import { MAINLAND, pathOf, project } from "../../components/geo";
import { useT, type Bi } from "../../i18n";
import { LANDS, RIVERS } from "./coast";
import { svgPath } from "./geometry";
import { REGION_IDS, REGIONS, type RegionId } from "./regions";
import "./KingdomMap.css";

const LAND = svgPath(LANDS.map((ring) => ring.map(project)));
const REGION_PATHS = Object.fromEntries(
  REGION_IDS.map((id) => [id, svgPath([REGIONS[id].ring.map(project)])]),
) as Record<RegionId, string>;
const RIVER_PATH = svgPath(Object.values(RIVERS).map((r) => r.map(project)), false);
const TODAY = pathOf(MAINLAND);

/**
 * The medieval kingdom of France on the shared France map, with each region filled by the caller.
 * Regions are clipped to the coastline. Today's border is drawn dashed on top for reference.
 */
export function KingdomMap({
  label,
  fill,
  selected,
  onPick,
  names = false,
  children,
}: {
  label: Bi;
  fill: (id: RegionId) => string;
  selected?: RegionId | null;
  onPick?: (id: RegionId) => void;
  names?: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const clip = `km-land-${useId().replace(/:/g, "")}`;
  return (
    <FranceMap label={label} outline={false}>
      <defs>
        <clipPath id={clip}>
          <path d={LAND} />
        </clipPath>
      </defs>
      <path className="km-land" d={LAND} />
      <g clipPath={`url(#${clip})`}>
        {REGION_IDS.map((id) => (
          <path
            key={id}
            d={REGION_PATHS[id]}
            className={[onPick ? "km-region pickable" : "km-region", selected === id ? "selected" : ""].join(" ")}
            style={{ fill: fill(id) }}
            onClick={onPick && (() => onPick(id))}
          >
            <title>{t(REGIONS[id].name)}</title>
          </path>
        ))}
        <path className="km-river" d={RIVER_PATH} />
      </g>
      <path className="km-today" d={TODAY} />
      {names &&
        REGION_IDS.map((id) => {
          const [x, y] = project(REGIONS[id].label);
          return (
            <text key={id} className="km-name" x={x} y={y} textAnchor="middle">
              {t(REGIONS[id].name)}
            </text>
          );
        })}
      {children}
    </FranceMap>
  );
}
