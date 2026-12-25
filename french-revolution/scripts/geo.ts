// Builds src/geo/generated/<view>.json, one map per view in src/geo/views.ts.
// Sources: Natural Earth 1:10m (public domain) and OpenStreetMap through Overpass (ODbL).
//
// usage: bun scripts/geo.ts           download once into node_modules/.cache/geo, then write every view
//        bun scripts/geo.ts places    print how far each PARIS_PLACES entry sits from its reference
//
// Delete a folder under node_modules/.cache/geo to download that source again.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { difference, intersection, union, type MultiPolygon, type Pair, type Polygon } from "polygon-clipping";
import { EXCLUSIONS, RIVERS, type ExclusionId, type RiverId } from "../src/geo/names";
import { PARIS_PLACES, type PlaceId } from "../src/geo/paris";
import { projection, type LonLat, type XY } from "../src/geo/project";
import { centroid, clipLine, encodePath, ringArea, simplifyLine, simplifyRing, type Rect, type Ring } from "../src/geo/shape";
import { VIEWS, type View } from "../src/geo/views";
import type { Department, ViewData } from "../src/geo/data";
import { DEPARTMENTS_1790, PROVINCES, type Department1790Id, type France1790, type ProvinceId } from "../src/courses/revolution/newOrder/france1790";

const ROOT = new URL("../", import.meta.url).pathname;
const CACHE = join(ROOT, "node_modules/.cache/geo");
const OUT = join(ROOT, "src/geo/generated");
const OUT_1790 = join(ROOT, "src/courses/revolution/newOrder/generated/france1790.json");
const NATURAL_EARTH = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";
const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const AGENT = { "User-Agent": "learning-course-geo/1.0" };

/** Simplification tolerance and the smallest ring kept, in SVG units of a 1000-unit-wide map. */
const TOLERANCE = 0.7;
const MIN_AREA = 6;

// ---------------------------------------------------------------- downloads

/** Reads a source from the cache, or downloads it there first. A half-written download never lands in the cache. */
async function cached(name: string, download: () => Promise<string>): Promise<unknown> {
  const dir = join(CACHE, name);
  const file = join(dir, "data.json");
  if (!existsSync(file)) {
    console.log(`downloading ${name}`);
    const body = await download();
    JSON.parse(body);
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${file}.part`, body);
    renameSync(`${file}.part`, file);
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

async function get(url: string): Promise<string> {
  const res = await fetch(url, { headers: AGENT });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

async function overpass(query: string): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const url = OVERPASS[attempt % OVERPASS.length]!;
    const res = await fetch(url, { method: "POST", headers: AGENT, body: new URLSearchParams({ data: query }) }).catch((e: Error) => e);
    if (!(res instanceof Error) && res.ok) return res.text();
    console.log(`  ${url}: ${res instanceof Error ? res.message : `HTTP ${res.status}`}, retrying`);
    await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
  }
  throw new Error("Overpass kept failing");
}

// ---------------------------------------------------------------- parsing sources

type Feature = { properties: Record<string, unknown>; geometry: { type: string; coordinates: unknown } | null };
type Line = Pair[];

const featuresOf = (json: unknown): Feature[] => (json as { features: Feature[] }).features.filter((f) => f.geometry);
const naturalEarth = async (layer: string) => featuresOf(await cached(layer, () => get(`${NATURAL_EARTH}/${layer}.geojson`)));

function polygonsOf(f: Feature): MultiPolygon {
  const g = f.geometry!;
  if (g.type === "Polygon") return [g.coordinates as Polygon];
  if (g.type === "MultiPolygon") return g.coordinates as MultiPolygon;
  return [];
}

function linesOf(f: Feature): Line[] {
  const g = f.geometry!;
  if (g.type === "LineString") return [g.coordinates as Line];
  if (g.type === "MultiLineString") return g.coordinates as Line[];
  return [];
}

type OsmWay = { type: "way"; role?: string; geometry: { lat: number; lon: number }[]; tags?: Record<string, string> };
type OsmElement = { type: string; id: number; tags?: Record<string, string>; members?: (OsmWay | { type: "node"; role: string; lat: number; lon: number })[]; geometry?: OsmWay["geometry"] };

const osm = async (name: string, query: string) =>
  ((await cached(`osm-${name}`, () => overpass(`[out:json][timeout:180];${query}`))) as { elements: OsmElement[] }).elements;

const pairs = (g: OsmWay["geometry"]): Line => g.map((p) => [p.lon, p.lat]);
const same = (a: Pair, b: Pair) => a[0] === b[0] && a[1] === b[1];

/** Joins the ways of a multipolygon into closed rings by matching their ends. Ways that never close are dropped. */
function rings(ways: Line[]): Line[] {
  const left = ways.map((w) => [...w]);
  const out: Line[] = [];
  while (left.length) {
    const ring = left.pop()!;
    for (let grew = true; grew && !same(ring[0]!, ring.at(-1)!); ) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const w = left[i]!;
        const end = ring.at(-1)!;
        if (same(w[0]!, end)) ring.push(...w.slice(1));
        else if (same(w.at(-1)!, end)) ring.push(...w.reverse().slice(1));
        else continue;
        left.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (ring.length > 3 && same(ring[0]!, ring.at(-1)!)) out.push(ring);
  }
  return out;
}

/** The area of an OSM multipolygon relation or closed way: its outer rings minus its inner rings. */
function areaOf(e: OsmElement): MultiPolygon {
  if (e.type === "way") return e.geometry && same(pairs(e.geometry)[0]!, pairs(e.geometry).at(-1)!) ? [[pairs(e.geometry)]] : [];
  const ways = (e.members ?? []).filter((m): m is OsmWay => m.type === "way" && !!m.geometry);
  const outer = rings(ways.filter((w) => w.role !== "inner").map((w) => pairs(w.geometry)));
  const inner = rings(ways.filter((w) => w.role === "inner").map((w) => pairs(w.geometry)));
  if (!outer.length) return [];
  const solid = union(...outer.map((r): Polygon => [r]) as [Polygon, ...Polygon[]]);
  return inner.length ? difference(solid, ...inner.map((r): Polygon => [r])) : solid;
}

const unionAll = (parts: MultiPolygon[]): MultiPolygon => {
  const nonEmpty = parts.filter((p) => p.length);
  return nonEmpty.length ? union(nonEmpty[0]!, ...nonEmpty.slice(1)) : [];
};

/** Drops the slivers that two sources with slightly different borders leave after a difference. */
const dropSlivers = (m: MultiPolygon, minDeg2 = 0.0004) => m.filter((p) => ringArea(p[0]!) > minDeg2);

// ---------------------------------------------------------------- layers in degrees

const RIVER_SOURCES: Record<RiverId, readonly string[]> = {
  seine: ["Seine"],
  loire: ["Loire"],
  rhone: ["Rhône", "Rhne"],
  saone: ["Saône", "Sane"],
  garonne: ["Garonne"],
  dordogne: ["Dordogne"],
  durance: ["Durance"],
  rhine: ["Rhein", "Rhine", "Rhin"],
  meuse: ["Maas"],
  moselle: ["Mosel"],
  marne: ["Marne"],
  scheldt: ["Schelde"],
  po: ["Po"],
  adige: ["Adige"],
  mincio: ["Mincio"],
  tiber: ["Tevere"],
  danube: ["Donau", "Danube"],
  nile: ["Nile", "Rosetta Branch", "Damietta Branch"],
};

/** The 40 communes of the County of Montbéliard annexed in 1793, as English Wikipedia lists them. */
const MONTBELIARD = [
  "Abbévillers", "Aibre", "Allenjoie", "Allondans", "Arbouans", "Audincourt", "Badevel", "Bart", "Bavans", "Bethoncourt",
  "Bretigney", "Brognard", "Courcelles-lès-Montbéliard", "Couthenans", "Dambenois", "Dampierre-les-Bois", "Dasle", "Désandans",
  "Dung", "Étouvans", "Étupes", "Exincourt", "Fesches-le-Châtel", "Grand-Charmont", "Issans", "Laire", "Montbéliard", "Nommay",
  "Présentevillers", "Raynans", "Sainte-Marie", "Sainte-Suzanne", "Saint-Julien-lès-Montbéliard", "Semondans", "Sochaux",
  "Taillecourt", "Valentigney", "Le Vernoy", "Vieux-Charmont", "Voujeaucourt",
];

async function sources() {
  const [land, lakes, lakesEurope, rivers, riversEurope, borders, admin1] = await Promise.all(
    ["ne_10m_land", "ne_10m_lakes", "ne_10m_lakes_europe", "ne_10m_rivers_lake_centerlines", "ne_10m_rivers_europe", "ne_10m_admin_0_boundary_lines_land", "ne_10m_admin_1_states_provinces"].map(naturalEarth),
  );

  const riverLines = new Map<RiverId, Line[]>();
  for (const f of [...rivers!, ...riversEurope!]) {
    const name = String(f.properties.name ?? "");
    const id = (Object.keys(RIVER_SOURCES) as RiverId[]).find((k) => RIVER_SOURCES[k].includes(name));
    if (id) riverLines.set(id, [...(riverLines.get(id) ?? []), ...linesOf(f)]);
  }
  for (const id of Object.keys(RIVERS) as RiverId[]) if (!riverLines.has(id)) throw new Error(`no Natural Earth line for the ${id}`);

  const metro = admin1!.filter((f) => f.properties.adm0_a3 === "FRA" && f.properties.type_en === "Metropolitan department");
  const departments = metro.map((f) => ({
    code: String(f.properties.iso_3166_2).replace("FR-", ""),
    name: { en: String(f.properties.name_fr), ja: String(f.properties.name_ja) },
    area: polygonsOf(f),
  }));
  if (departments.length !== 96) throw new Error(`expected 96 metropolitan departments, got ${departments.length}`);
  const dept = (code: string) => departments.find((d) => d.code === code)!.area;

  const ADMIN = 'relation["boundary"="administrative"]';
  // One at a time: Overpass refuses parallel requests from one client.
  const queries = [
    ["arrondissements", `${ADMIN}["admin_level"="7"]["ref:INSEE"~"^(061|841)$"];out geom;`],
    ["communes", `(${ADMIN}["admin_level"="8"]["name"~"^(Mulhouse|Illzach)$"](47.7,7.2,47.8,7.45);${ADMIN}["admin_level"="8"]["name"="Cavaillon"](43.75,4.95,43.9,5.15);${ADMIN}["admin_level"="8"]["name"~"^(${MONTBELIARD.join("|")})$"](47.38,6.6,47.65,7.05););out geom;`],
    ["seine", `(relation["natural"="water"]["water"="river"](48.74,2.0,48.93,2.5);way["natural"="water"]["water"="river"](48.74,2.0,48.93,2.5););out geom;`],
    ["ile-aux-cygnes", `way["place"="islet"]["name"="Île aux Cygnes"](48.84,2.27,48.86,2.30);out geom;`],
    ["metro-2-6", `relation["type"="route"]["route"="subway"]["ref"~"^(2|6)$"](48.80,2.20,48.91,2.47);out geom;`],
    // Tarn-et-Garonne was made in 1808, so the 1790 map splits it between Lot and Haute-Garonne.
    ["arrondissements-82", `${ADMIN}["admin_level"="7"]["ref:INSEE"~"^(821|822)$"];out geom;`],
  ] as const;
  const osmData: OsmElement[][] = [];
  for (const [name, query] of queries) osmData.push(await osm(name, query));
  const [arrondissementsNiceApt, communes, water, cygnes, metroLines, arrondissements82] = osmData as [OsmElement[], OsmElement[], OsmElement[], OsmElement[], OsmElement[], OsmElement[]];
  const arrondissements = [...arrondissementsNiceApt, ...arrondissements82];

  const commune = (name: string) => {
    const e = communes.find((c) => c.tags?.name === name);
    if (!e) throw new Error(`OpenStreetMap has no commune named ${name}`);
    return areaOf(e);
  };
  const arrondissement = (ref: string) => {
    const e = arrondissements.find((a) => a.tags?.["ref:INSEE"] === ref);
    if (!e) throw new Error(`OpenStreetMap has no arrondissement ${ref}`);
    return areaOf(e);
  };

  // France in 1789: today's mainland and Corsica, minus what the king did not rule.
  const savoy = union(dept("73"), dept("74"));
  const kingdomBase = unionAll(departments.filter((d) => d.code !== "73" && d.code !== "74").map((d) => d.area));
  const excluded: Record<ExclusionId, MultiPolygon> = {
    savoy,
    // Roughly today's arrondissement of Nice: Alpes-Maritimes minus the arrondissement of Grasse, which was Provence.
    nice: dropSlivers(difference(dept("06"), arrondissement("061"))),
    // Vaucluse minus the arrondissement of Apt (the Luberon, which was Provence), but with papal Cavaillon.
    comtat: dropSlivers(union(difference(dept("84"), arrondissement("841")), intersection(dept("84"), commune("Cavaillon")))),
    mulhouse: intersection(kingdomBase, union(commune("Mulhouse"), commune("Illzach"))),
    montbeliard: intersection(kingdomBase, unionAll(MONTBELIARD.map(commune))),
  };
  const kingdom = dropSlivers(difference(kingdomBase, excluded.nice, excluded.comtat, excluded.mulhouse, excluded.montbeliard));

  // The Seine and the Marne as they run today, with the Île aux Cygnes (made in 1827) under water again.
  const usable = water.filter((e) => !e.tags?.tunnel && !e.tags?.harbour);
  const seine = union(unionAll(usable.map(areaOf)), unionAll(cygnes.map(areaOf)));

  // The Farmers-General wall, approximated by the stations of Métro line 6 (Étoile to Nation, south) and line 2 (Nation to Étoile, north).
  const stops = (ref: string, from: string) => {
    const r = metroLines.find((m) => m.tags?.ref === ref && m.tags?.from?.startsWith(from))!;
    return r.members!.flatMap((m) => (m.type === "node" && /stop/.test(m.role) ? [[m.lon, m.lat] as Pair] : []));
  };
  const line2 = stops("2", "Nation");
  const etoile = line2.findIndex(([lon, lat]) => Math.hypot(lon - 2.295, lat - 48.874) < 0.003);
  const wall: Line = [...stops("6", "Charles de Gaulle"), ...line2.slice(1, etoile)];
  console.log(`wall: ${wall.length} stations`);

  return {
    land: land!.map(polygonsOf),
    // Reservoirs are modern, so a map of the 1790s leaves them out.
    lakes: [...lakes!, ...lakesEurope!].filter((f) => f.properties.featurecla !== "Reservoir").map(polygonsOf),
    rivers: riverLines,
    borders: borders!.flatMap(linesOf),
    departments,
    kingdom,
    excluded,
    seine,
    wall,
    dept,
    arrondissement,
  };
}

type Sources = Awaited<ReturnType<typeof sources>>;

// ---------------------------------------------------------------- one view

const boundsOf = (m: MultiPolygon) => {
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of m) for (const [x, y] of p[0]!) [w, s, e, n] = [Math.min(w, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)];
  return { w, s, e, n };
};

/** Paths for one view: `area` unions shapes cut to the view, and `overlaps` says whether a shape reaches into it. */
function painter(view: View) {
  const { project } = projection(view);
  const padLon = (view.east - view.west) * 0.02, padLat = (view.north - view.south) * 0.02;
  const box = { w: view.west - padLon, e: view.east + padLon, s: view.south - padLat, n: view.north + padLat };
  const boxPolygon: Polygon = [[[box.w, box.s], [box.e, box.s], [box.e, box.n], [box.w, box.n], [box.w, box.s]]];
  const overlaps = (m: MultiPolygon) => {
    const b = boundsOf(m);
    return b.e > box.w && b.w < box.e && b.n > box.s && b.s < box.n;
  };
  const area = (parts: MultiPolygon[]): string => {
    const inside = parts.filter((p) => p.length && overlaps(p)).map((p) => intersection(p, boxPolygon));
    const merged = unionAll(inside);
    const out: Ring[] = [];
    for (const poly of merged)
      for (const ring of poly) {
        const projected = simplifyRing(ring.map((p) => project(p)), TOLERANCE);
        if (projected.length >= 3 && ringArea(projected) >= MIN_AREA) out.push(projected);
      }
    return encodePath(out, true);
  };
  return { area, overlaps };
}

const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

/** The center of a shape's largest piece, for a label. */
const lonLatOf = (m: MultiPolygon): LonLat => {
  const biggest = [...m].sort((a, b) => ringArea(b[0]!) - ringArea(a[0]!))[0]![0]!;
  const [lon, lat] = centroid(biggest);
  return [round(lon, 3), round(lat, 3)];
};

function build(view: View, src: Sources): ViewData {
  const { width, height, project } = projection(view);
  const rect: Rect = { x0: -width * 0.02, y0: -height * 0.02, x1: width * 1.02, y1: height * 1.02 };
  const { area, overlaps } = painter(view);

  const lines = (ls: readonly Line[]): XY[][] =>
    ls.flatMap((l) => clipLine(l.map((p) => project(p)), rect)).map((l) => simplifyLine(l, TOLERANCE));

  if (view.kind === "city") {
    return {
      land: encodePath([[[0, 0], [width, 0], [width, height], [0, height]]], true),
      lakes: "",
      rivers: [],
      borders: "",
      departments: [],
      kingdom1789: null,
      water: area([src.seine]),
      wall: encodePath([src.wall.map((p) => project(p))], true),
    };
  }

  const rivers = (Object.keys(RIVERS) as RiverId[]).flatMap((id) => {
    const pieces = lines(src.rivers.get(id)!);
    if (!pieces.length) return [];
    return [{ id, d: encodePath(pieces, false), label: riverLabel(pieces, width) }];
  });

  // Departments only where they are big enough to read: a degree spans at least 60 units.
  const readable = width / (view.east - view.west) >= 60;
  const departments: Department[] = src.departments.flatMap((d) => {
    const path = readable && overlaps(d.area) ? area([d.area]) : "";
    return path ? [{ code: d.code, name: d.name, d: path, at: lonLatOf(d.area) }] : [];
  });

  const kingdomPath = area([src.kingdom]);
  const excluded = (Object.keys(EXCLUSIONS) as ExclusionId[]).flatMap((id) => {
    const d = area([src.excluded[id]]);
    return d ? [{ id, d, at: lonLatOf(src.excluded[id]) }] : [];
  });

  return {
    land: area(src.land),
    lakes: area(src.lakes),
    rivers,
    borders: encodePath(lines(src.borders), false),
    departments,
    kingdom1789: kingdomPath ? { d: kingdomPath, excluded } : null,
    water: "",
    wall: "",
  };
}

/**
 * The 83 departments of 1790 and the provinces they were carved from, on the FRANCE view. Each
 * department is the union of its modern parts, less the lands the king did not rule.
 */
function build1790(src: Sources): France1790 {
  const { area } = painter(VIEWS.france);
  const notFrench = unionAll(Object.values(src.excluded));
  const partOf = (part: string): MultiPolygon => {
    const [code, arr] = part.split(":") as [string, string | undefined];
    return arr ? intersection(src.dept(code), src.arrondissement(arr)) : src.dept(code);
  };
  const shapes = new Map<Department1790Id, MultiPolygon>();
  for (const [id, dep] of Object.entries(DEPARTMENTS_1790) as [Department1790Id, (typeof DEPARTMENTS_1790)[Department1790Id]][])
    shapes.set(id, dropSlivers(difference(unionAll(dep.parts.map(partOf)), notFrench)));
  const departments = [...shapes].map(([id, m]) => ({ id, d: area([m]), at: lonLatOf(m) }));
  const provinces = (Object.keys(PROVINCES) as ProvinceId[]).map((id) => {
    const m = unionAll([...shapes].filter(([d]) => DEPARTMENTS_1790[d].province === id).map(([, m]) => m));
    return { id, d: area([m]), at: lonLatOf(m) };
  });
  return { provinces, departments };
}

/** Where to write a river's name: halfway along its longest piece, turned to follow it and never upside down. */
function riverLabel(pieces: XY[][], width: number): readonly [number, number, number] | null {
  const len = (l: XY[]) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0);
  const longest = pieces.reduce((a, b) => (len(b) > len(a) ? b : a));
  const total = len(longest);
  if (total < width * 0.05) return null;
  const at = (target: number): XY => {
    let walked = 0;
    for (let i = 1; i < longest.length; i++) {
      const [a, b] = [longest[i - 1]!, longest[i]!];
      const step = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (walked + step >= target) {
        const t = step ? (target - walked) / step : 0;
        return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      }
      walked += step;
    }
    return longest.at(-1)!;
  };
  const [x, y] = at(total / 2);
  const [a, b] = [at(total / 2 - width * 0.03), at(total / 2 + width * 0.03)];
  let angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  return [Math.round(x), Math.round(y), Math.round(angle)];
}

// ---------------------------------------------------------------- places

/** Where French Wikipedia or OpenStreetMap puts each place, to compare against PARIS_PLACES. */
const PLACE_REFERENCES: Record<PlaceId, { wiki?: string; osm?: string }> = {
  bastille: { wiki: "Bastille (Paris)", osm: "node(13411401985)" },
  faubourgSaintAntoine: { wiki: "Faubourg Saint-Antoine" },
  hotelDeVille: { wiki: "Hôtel de ville de Paris" },
  tuileries: { wiki: "Palais des Tuileries" },
  manege: { wiki: "Salle du Manège" },
  palaisRoyal: { osm: "relation(3300400)" },
  jacobins: { osm: "way(54155008)" },
  cordeliers: { wiki: "Couvent des Cordeliers de Paris" },
  champDeMars: { osm: "way(4208595)" },
  invalides: { wiki: "Hôtel des Invalides", osm: "relation(1463538)" },
  placeDeLaRevolution: { wiki: "Place de la Concorde" },
  conciergerie: { osm: "node(910390736)" },
  notreDame: { wiki: "Cathédrale Notre-Dame de Paris" },
  versailles: { wiki: "Château de Versailles" },
};

async function checkPlaces() {
  const meters = ([a, b]: LonLat, [c, d]: LonLat) => Math.hypot((c - a) * 111320 * Math.cos((b * Math.PI) / 180), (d - b) * 110540);
  const titles = Object.values(PLACE_REFERENCES).flatMap((r) => (r.wiki ? [r.wiki] : []));
  const wikiUrl = `https://fr.wikipedia.org/w/api.php?${new URLSearchParams({ action: "query", prop: "coordinates", format: "json", redirects: "1", titles: titles.join("|") })}`;
  const wiki = JSON.parse(await get(wikiUrl)) as { query: { pages: Record<string, { title: string; coordinates?: { lon: number; lat: number }[] }>; redirects?: { from: string; to: string }[] } };
  const titleOf = (t: string) => wiki.query.redirects?.find((r) => r.from === t)?.to ?? t;
  const wikiAt = (t: string) => Object.values(wiki.query.pages).find((p) => p.title === titleOf(t))?.coordinates?.[0];
  const osmIds = Object.values(PLACE_REFERENCES).flatMap((r) => (r.osm ? [r.osm] : []));
  const found = JSON.parse(await overpass(`[out:json];(${osmIds.join(";")};);out center;`)) as { elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number } }[] };
  const osmAt = (sel: string) => found.elements.find((e) => sel === `${e.type}(${e.id})`);
  for (const [id, place] of Object.entries(PARIS_PLACES) as [PlaceId, (typeof PARIS_PLACES)[PlaceId]][]) {
    const ref = PLACE_REFERENCES[id];
    const parts: string[] = [];
    const w = ref.wiki ? wikiAt(ref.wiki) : undefined;
    if (w) parts.push(`fr.wikipedia "${ref.wiki}" ${Math.round(meters(place.at, [w.lon, w.lat]))} m`);
    const o = ref.osm ? osmAt(ref.osm) : undefined;
    const oc = o?.center ?? (o?.lat !== undefined ? { lat: o.lat, lon: o.lon! } : undefined);
    if (oc) parts.push(`OSM ${ref.osm} ${Math.round(meters(place.at, [oc.lon, oc.lat]))} m`);
    console.log(`${id.padEnd(22)} ${parts.join(", ") || "NO REFERENCE FOUND"}`);
  }
}

// ---------------------------------------------------------------- main

if (process.argv[2] === "places") {
  await checkPlaces();
} else {
  const src = await sources();
  mkdirSync(OUT, { recursive: true });
  let total = 0;
  for (const view of Object.values(VIEWS)) {
    const json = JSON.stringify(build(view, src));
    writeFileSync(join(OUT, `${view.id}.json`), `${json}\n`);
    total += json.length;
    console.log(`${view.id.padEnd(18)} ${(json.length / 1024).toFixed(0).padStart(4)} KB`);
  }
  console.log(`${"total".padEnd(18)} ${(total / 1024).toFixed(0).padStart(4)} KB`);
  const json1790 = JSON.stringify(build1790(src));
  mkdirSync(join(OUT_1790, ".."), { recursive: true });
  writeFileSync(OUT_1790, `${json1790}\n`);
  console.log(`${"france 1790".padEnd(18)} ${(json1790.length / 1024).toFixed(0).padStart(4)} KB`);
}
