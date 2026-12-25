import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../i18n";
import { loadView, loadedView, type ViewData } from "../geo/data";
import { EXCLUSIONS, RIVERS, type ExclusionId } from "../geo/names";
import { arc, arrowHead, projection, type LonLat, type Projection } from "../geo/project";
import type { View, ViewId } from "../geo/views";
import "./GeoMap.css";

/** Optional layers. Land, sea, lakes, and a city view's Seine are always drawn. */
export type Layer = "rivers" | "riverNames" | "borders" | "departments" | "kingdom1789" | "wall";

export type Tone = "text" | "muted" | "accent" | "accent-2" | "warn" | "bad" | "good" | "electron";

type Geo = Projection & {
  view: View;
  data: ViewData;
  /** SVG units per CSS pixel at the map's current size. Multiply a size in pixels by it. */
  px: number;
};

const GeoContext = createContext<Geo | null>(null);

/** The map a child draws into: `project` turns [lon, lat] into SVG units, and `px` sizes marks in screen pixels. */
export function useGeo(): Geo {
  const geo = useContext(GeoContext);
  if (!geo) throw new Error("useGeo needs a GeoMap around it");
  return geo;
}

const DEFAULT_LAYERS: Record<View["kind"], readonly Layer[]> = { region: ["rivers", "borders"], city: ["wall"] };

const CREDIT: Record<View["kind"], Bi> = {
  region: { en: "Natural Earth: today's coastline and borders", ja: "Natural Earth：現在の海岸線と国境" },
  city: { en: "© OpenStreetMap contributors: today's Seine", ja: "© OpenStreetMap 貢献者：現在のセーヌ川" },
};

/** What a map draws while its data loads: the sea alone. */
const EMPTY: ViewData = { land: "", lakes: "", rivers: [], borders: "", departments: [], kingdom1789: null, water: "", wall: "" };

/** The view's map, loading it on first use. Null until it arrives. */
function useViewData(id: ViewId): ViewData | null {
  const [got, setGot] = useState(() => ({ id, data: loadedView(id) }));
  useEffect(() => {
    let live = true;
    if (!loadedView(id)) loadView(id).then((data) => live && setGot({ id, data }));
    return () => {
      live = false;
    };
  }, [id]);
  return got.id === id && got.data ? got.data : loadedView(id);
}

/**
 * A map of one view as a responsive SVG. Children draw in [lon, lat] through `useGeo()`, or with
 * `Pin`, `Label`, `Arrow`, and `Area` below. The caption names the sources and explains the
 * approximate layers, so a lesson does not need to.
 */
export function GeoMap({ view, label, layers, credit, children }: {
  view: View;
  label: Bi;
  layers?: readonly Layer[];
  /** Extra source text for what the children draw, such as a route. */
  credit?: Bi;
  children?: ReactNode;
}) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const hatch = `geo-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const proj = useMemo(() => projection(view), [view]);
  const loaded = useViewData(view.id);
  const data = loaded ?? EMPTY;
  const [px, setPx] = useState(proj.width / 640);
  const on = new Set(layers ?? DEFAULT_LAYERS[view.kind]);

  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => el.clientWidth && setPx(proj.width / el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [proj.width]);

  const geo = useMemo<Geo>(() => ({ ...proj, view, data, px }), [proj, view, data, px]);
  const kingdom = on.has("kingdom1789") ? data.kingdom1789 : null;
  const wall = on.has("wall") && !!data.wall;

  return (
    <figure className="geo" style={{ "--geo-aspect": proj.width / proj.height } as CSSProperties}>
      <svg ref={svg} viewBox={`0 0 ${proj.width} ${proj.height}`} role="img" aria-label={t(label)}>
        <defs>
          <pattern id={hatch} patternUnits="userSpaceOnUse" width={7 * px} height={7 * px} patternTransform="rotate(45)">
            <rect width={7 * px} height={7 * px} className="geo-hatch-bg" />
            <line x1={0} y1={0} x2={0} y2={7 * px} className="geo-hatch-line" strokeWidth={2.5 * px} />
          </pattern>
        </defs>
        <rect className="geo-sea" width={proj.width} height={proj.height} />
        <g className={loaded ? "geo-body ready" : "geo-body"}>
          <path className="geo-land" d={data.land} />
          {kingdom && <path className="geo-kingdom" d={kingdom.d} />}
          {kingdom?.excluded.map((x) => <path key={x.id} className="geo-excluded" d={x.d} fill={`url(#${hatch})`} />)}
          {on.has("departments") && data.departments.map((d) => <path key={d.code} className="geo-department" d={d.d} />)}
          {kingdom && <path className="geo-kingdom-edge" d={kingdom.d} />}
          <path className="geo-lake" d={data.lakes} />
          {data.water && <path className="geo-water" d={data.water} />}
          {on.has("rivers") && data.rivers.map((r) => <path key={r.id} className="geo-river" d={r.d} />)}
          {on.has("borders") && <path className="geo-border" d={data.borders} />}
          {wall && <path className="geo-wall" d={data.wall} />}
          {on.has("riverNames") &&
            data.rivers.map(({ id, label: at }) =>
              at ? (
                <text key={id} className="geo-river-name" fontSize={11 * px} strokeWidth={2.5 * px} transform={`translate(${at[0]} ${at[1]}) rotate(${at[2]})`} dy={-4 * px} textAnchor="middle">
                  {t(RIVERS[id])}
                </text>
              ) : null,
            )}
          <GeoContext.Provider value={geo}>{children}</GeoContext.Provider>
        </g>
      </svg>
      {loaded && <Caption kind={view.kind} kingdom={kingdom} wall={wall} departments={on.has("departments") && data.departments.length > 0} credit={credit} />}
    </figure>
  );
}

/** The legend and the sources, which also say what the map shows only approximately. */
function Caption({ kind, kingdom, wall, departments, credit }: { kind: View["kind"]; kingdom: ViewData["kingdom1789"]; wall: boolean; departments: boolean; credit?: Bi }) {
  const t = useT();
  return (
    <figcaption className="geo-caption">
      {(kingdom || wall) && (
        <span className="geo-legend">
          {kingdom && (
            <span className="geo-key">
              <i className="geo-swatch geo-swatch-kingdom" />
              <T en="France in 1789" ja="1789年のフランス" />
            </span>
          )}
          {kingdom && kingdom.excluded.length > 0 && (
            <span className="geo-key">
              <i className="geo-swatch geo-swatch-excluded" />
              <T en="Not French in 1789" ja="1789年にはフランス領ではない" />
            </span>
          )}
          {wall && (
            <span className="geo-key">
              <i className="geo-swatch geo-swatch-wall" />
              <T en="Farmers-General wall" ja="徴税請負人の壁" />
            </span>
          )}
        </span>
      )}
      <span className="geo-credit">
        {t(CREDIT[kind])}
        {kingdom && <T en=". France in 1789 is approximate, drawn on today's department boundaries" ja="。1789年のフランスの範囲はおおよそで、現在の県境で描いています" />}
        {departments && <T en=". Departments as they are today" ja="。県境は現在のもの" />}
        {wall && <T en=". The wall follows today's Métro lines 2 and 6, which run along the boulevards that replaced it" ja="。壁の位置は、壁の跡にできた大通りを走るメトロ2号線と6号線から描いています" />}
        {credit && <>{t({ en: ". ", ja: "。" })}{t(credit)}</>}
      </span>
    </figcaption>
  );
}

/** Draws in one color. Colors go on this plain group, never on a `motion` element inside it. */
export function Tinted({ tone = "accent", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <g className={`geo-tone-${tone} ${className}`}>{children}</g>;
}

/**
 * Rings that spread from a point and fade, to mark where things are happening now. `at` and the radii are in SVG units.
 * Each ring fades in as it leaves the point instead of appearing at full strength, and a second ring runs half a
 * period behind the first, so the loop never visibly restarts. Under reduced motion it draws one still ring.
 */
export function Pulse({ at: [x, y], from, to, width, period = 1.6, delay = 0, peak = 0.8, className }: {
  at: readonly [number, number];
  from: number;
  to: number;
  width: number;
  period?: number;
  delay?: number;
  peak?: number;
  className?: string;
}) {
  if (useReducedMotion()) return <circle className={className} cx={x} cy={y} r={(from + to) / 2} strokeWidth={width} opacity={peak / 2} />;
  return (
    <>
      {[0, 0.5].map((phase) => (
        <motion.circle
          key={phase}
          className={className}
          cx={x}
          cy={y}
          strokeWidth={width}
          initial={{ r: from, opacity: 0 }}
          animate={{ r: [from, to], opacity: [0, peak, 0] }}
          transition={{
            r: { duration: period, ease: [0.25, 0.6, 0.4, 1], repeat: Infinity, delay: delay + phase * period },
            opacity: { duration: period, times: [0, 0.18, 1], ease: "easeInOut", repeat: Infinity, delay: delay + phase * period },
          }}
        />
      ))}
    </>
  );
}

/** Text with a halo so that it reads over coastlines and rivers. */
export function Label({ at, text, tone = "text", size = 12, anchor = "middle", dx = 0, dy = 0, weight }: {
  at: LonLat;
  text: Bi;
  tone?: Tone;
  /** Font size in screen pixels. */
  size?: number;
  anchor?: "start" | "middle" | "end";
  /** Offsets in screen pixels. */
  dx?: number;
  dy?: number;
  weight?: number;
}) {
  const { project, px } = useGeo();
  const t = useT();
  const [x, y] = project(at);
  return (
    <Tinted tone={tone}>
      <text className="geo-label" x={x + dx * px} y={y + dy * px} fontSize={size * px} strokeWidth={3.5 * px} textAnchor={anchor} dominantBaseline="middle" style={weight ? { fontWeight: weight } : undefined}>
        {t(text)}
      </text>
    </Tinted>
  );
}

/** A dot with an optional name beside it, on the side with more room unless `side` says. */
export function Pin({ at, label, tone = "accent", r = 4.5, side }: { at: LonLat; label?: Bi; tone?: Tone; r?: number; side?: "left" | "right" }) {
  const { project, px, width } = useGeo();
  const [x, y] = project(at);
  const left = side ? side === "left" : x > width * 0.78;
  return (
    <>
      <Tinted tone={tone}>
        <circle className="geo-pin" cx={x} cy={y} r={r * px} strokeWidth={1.5 * px} />
      </Tinted>
      {label && <Label at={at} text={label} anchor={left ? "end" : "start"} dx={left ? -(r + 4) : r + 4} />}
    </>
  );
}

/** A curved arrow from one place to another, such as a march or a voyage. It stops just short of `to`, clear of a pin there. */
export function Arrow({ from, to, tone = "accent", bend = 0.18, width = 2 }: { from: LonLat; to: LonLat; tone?: Tone; bend?: number; width?: number }) {
  const { project, px } = useGeo();
  const [a, b] = [project(from), project(to)];
  const { end, angle } = arc(a, b, bend, 7 * px);
  return (
    <Tinted tone={tone}>
      <path className="geo-arrow" d={arc(a, b, bend, 13 * px).d} strokeWidth={width * px} />
      <path className="geo-arrow-head" d={arrowHead(end, angle, 9 * px)} />
    </Tinted>
  );
}

/** A filled outline drawn from [lon, lat] corners, such as a region in revolt. */
export function Area({ points, tone = "warn" }: { points: readonly LonLat[]; tone?: Tone }) {
  const { pathOf, px } = useGeo();
  return (
    <Tinted tone={tone}>
      <path className="geo-area" d={pathOf(points)} strokeWidth={1.5 * px} />
    </Tinted>
  );
}

/** The name of a land the kingdom did not include in 1789, at its center. */
export function ExclusionLabel({ id, size = 11 }: { id: ExclusionId; size?: number }) {
  const { data } = useGeo();
  const at = data.kingdom1789?.excluded.find((x) => x.id === id)?.at;
  return at ? <Label at={at} text={EXCLUSIONS[id]} size={size} /> : null;
}
