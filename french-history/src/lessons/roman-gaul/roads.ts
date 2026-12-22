import type { LonLat } from "../../components/geo";

export type CityId =
  | "lugdunum" | "vienna" | "arausio" | "arelate" | "massalia" | "nemausus" | "narbo" | "augustonemetum" | "augustoritum"
  | "mediolanum" | "cabillonum" | "augustodunum" | "agedincum" | "lutetia" | "durocortorum" | "samarobriva" | "gesoriacum"
  | "andemantunnum" | "divodurum" | "treveri" | "alps" | "pyrenees";

/** A Roman town, or a road's exit from Gaul. Towns with a `monument` can be clicked. */
export type City = { readonly at: LonLat; readonly monument: boolean };

export const CITIES: Record<CityId, City> = {
  lugdunum: { at: [4.83, 45.76], monument: true },
  vienna: { at: [4.87, 45.53], monument: false },
  arausio: { at: [4.81, 44.14], monument: true },
  arelate: { at: [4.63, 43.68], monument: true },
  massalia: { at: [5.37, 43.3], monument: false },
  nemausus: { at: [4.36, 43.84], monument: true },
  narbo: { at: [3.0, 43.18], monument: false },
  augustonemetum: { at: [3.08, 45.78], monument: false },
  augustoritum: { at: [1.26, 45.83], monument: false },
  mediolanum: { at: [-0.63, 45.75], monument: true },
  cabillonum: { at: [4.85, 46.78], monument: false },
  augustodunum: { at: [4.3, 46.95], monument: false },
  agedincum: { at: [3.28, 48.2], monument: false },
  lutetia: { at: [2.35, 48.85], monument: true },
  durocortorum: { at: [4.03, 49.26], monument: true },
  samarobriva: { at: [2.3, 49.9], monument: false },
  gesoriacum: { at: [1.61, 50.73], monument: false },
  andemantunnum: { at: [5.33, 47.86], monument: false },
  divodurum: { at: [6.18, 49.12], monument: false },
  treveri: { at: [6.64, 49.75], monument: false },
  alps: { at: [6.73, 44.93], monument: false },
  pyrenees: { at: [2.88, 42.47], monument: false },
};

export const HUB: CityId = "lugdunum";

/** Agrippa's four roads out of Lugdunum (Strabo 4.6.11), the older Via Domitia (118 BC), and other main roads. */
export type RoadKind = "agrippa" | "domitia" | "other";

export type Road = { readonly from: CityId; readonly to: CityId; readonly kind: RoadKind; readonly via?: readonly LonLat[] };

export const ROADS: readonly Road[] = [
  { from: "lugdunum", to: "vienna", kind: "agrippa" },
  { from: "vienna", to: "arausio", kind: "agrippa" },
  { from: "arausio", to: "arelate", kind: "agrippa" },
  { from: "arelate", to: "massalia", kind: "agrippa" },
  { from: "lugdunum", to: "augustonemetum", kind: "agrippa" },
  { from: "augustonemetum", to: "augustoritum", kind: "agrippa" },
  { from: "augustoritum", to: "mediolanum", kind: "agrippa" },
  { from: "lugdunum", to: "cabillonum", kind: "agrippa" },
  { from: "cabillonum", to: "augustodunum", kind: "agrippa" },
  { from: "augustodunum", to: "durocortorum", kind: "agrippa" },
  { from: "durocortorum", to: "samarobriva", kind: "agrippa" },
  { from: "samarobriva", to: "gesoriacum", kind: "agrippa" },
  { from: "cabillonum", to: "andemantunnum", kind: "agrippa" },
  { from: "andemantunnum", to: "divodurum", kind: "agrippa" },
  { from: "divodurum", to: "treveri", kind: "agrippa" },
  { from: "alps", to: "nemausus", kind: "domitia", via: [[6.08, 44.56], [5.4, 43.88], [4.66, 43.81]] },
  { from: "nemausus", to: "narbo", kind: "domitia", via: [[3.22, 43.34]] },
  { from: "narbo", to: "pyrenees", kind: "domitia" },
  { from: "arelate", to: "nemausus", kind: "other", via: [[4.66, 43.81]] },
  { from: "augustodunum", to: "agedincum", kind: "other" },
  { from: "agedincum", to: "lutetia", kind: "other" },
];

/** The points a road passes through, from one end to the other. */
export const roadLine = (r: Road): readonly LonLat[] => [CITIES[r.from].at, ...(r.via ?? []), CITIES[r.to].at];

const EARTH_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance between two points. */
export function km([lon1, lat1]: LonLat, [lon2, lat2]: LonLat): number {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

export const lineKm = (line: readonly LonLat[]) => line.slice(1).reduce((sum, p, i) => sum + km(line[i]!, p), 0);

export type Route = { readonly cities: readonly CityId[]; readonly line: readonly LonLat[]; readonly km: number };

/** Shortest trip by road between two towns (Dijkstra). Null when no road joins them. */
export function route(from: CityId, to: CityId): Route | null {
  const best = new Map<CityId, { km: number; prev: CityId | null; road: Road | null }>([[from, { km: 0, prev: null, road: null }]]);
  const done = new Set<CityId>();
  for (;;) {
    let here: CityId | null = null;
    for (const [id, v] of best) if (!done.has(id) && (here === null || v.km < best.get(here)!.km)) here = id;
    if (here === null) return null;
    if (here === to) break;
    done.add(here);
    for (const r of ROADS) {
      if (r.from !== here && r.to !== here) continue;
      const next = r.from === here ? r.to : r.from;
      const d = best.get(here)!.km + lineKm(roadLine(r));
      if (d < (best.get(next)?.km ?? Infinity)) best.set(next, { km: d, prev: here, road: r });
    }
  }
  const cities: CityId[] = [];
  const line: LonLat[] = [];
  for (let c: CityId | null = to; c !== null; c = best.get(c)!.prev) {
    cities.unshift(c);
    const { road, prev } = best.get(c)!;
    if (!road || !prev) continue;
    const pts = roadLine(road);
    line.unshift(...(road.from === prev ? pts : [...pts].reverse()).slice(1));
  }
  line.unshift(CITIES[from].at);
  return { cities, line, km: best.get(to)!.km };
}

/** Vegetius (On Military Matters 1.9): soldiers trained to march 20 Roman miles in five summer hours. */
export const MARCH_KM_PER_DAY = 20 * 1.48;

export const marchDays = (distanceKm: number) => Math.round(distanceKm / MARCH_KM_PER_DAY);
