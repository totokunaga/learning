export const CITY_IDS = ["tokyo", "osaka", "singapore", "sydney", "mumbai", "london", "capeTown", "newYork", "losAngeles", "saoPaulo"] as const;
export type CityId = (typeof CITY_IDS)[number];

/** City centers in degrees, from each city's Wikipedia article. South and west are negative. */
export const CITIES: Readonly<Record<CityId, { lat: number; lon: number }>> = {
  tokyo: { lat: 35.6897, lon: 139.6922 },
  osaka: { lat: 34.6937, lon: 135.5023 },
  singapore: { lat: 1.2833, lon: 103.8333 },
  sydney: { lat: -33.8678, lon: 151.21 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  london: { lat: 51.5072, lon: -0.1275 },
  capeTown: { lat: -33.9249, lon: 18.4241 },
  newYork: { lat: 40.7128, lon: -74.006 },
  losAngeles: { lat: 34.0522, lon: -118.2437 },
  saoPaulo: { lat: -23.5505, lon: -46.6333 },
};

/** The routes a student can pick. Each one stays inside the map's band of latitudes. */
export const ROUTES = [
  { from: "tokyo", to: "osaka" },
  { from: "tokyo", to: "singapore" },
  { from: "tokyo", to: "losAngeles" },
  { from: "tokyo", to: "london" },
  { from: "tokyo", to: "newYork" },
  { from: "london", to: "newYork" },
  { from: "london", to: "capeTown" },
  { from: "losAngeles", to: "sydney" },
  { from: "saoPaulo", to: "capeTown" },
] as const satisfies readonly { from: CityId; to: CityId }[];

/** The map shows latitudes from 75°N to 60°S. */
export const MAP_NORTH = 75;
export const MAP_SOUTH = -60;

/** Mean radius of the Earth (IUGG). */
export const EARTH_RADIUS_KM = 6371;
/** Light in glass with a refractive index of about 1.47, rounded. In a vacuum it is 299,792 km/s. */
export const FIBER_KM_PER_S = 200_000;
export const VACUUM_KM_PER_S = 299_792;

const rad = (d: number) => (d * Math.PI) / 180;

type Vec = [number, number, number];
const toVec = ({ lat, lon }: { lat: number; lon: number }): Vec => [
  Math.cos(rad(lat)) * Math.cos(rad(lon)),
  Math.cos(rad(lat)) * Math.sin(rad(lon)),
  Math.sin(rad(lat)),
];

/** The angle between two cities as seen from the Earth's center. */
function centralAngle(a: CityId, b: CityId): number {
  const [x1, y1, z1] = toVec(CITIES[a]);
  const [x2, y2, z2] = toVec(CITIES[b]);
  return Math.acos(Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2)));
}

/** The shortest distance over the Earth's surface. Every real cable is longer than this. */
export function greatCircleKm(a: CityId, b: CityId): number {
  return EARTH_RADIUS_KM * centralAngle(a, b);
}

export function travelMs(km: number, kmPerS = FIBER_KM_PER_S): number {
  return (km / kmPerS) * 1000;
}

/**
 * Points along the great circle, with longitudes unwrapped so the line never jumps across the map's edge.
 * The points are equally spaced, so point k is k / steps of the way.
 */
export function greatCirclePath(a: CityId, b: CityId, steps = 64): readonly { lat: number; lon: number }[] {
  const p = toVec(CITIES[a]);
  const q = toVec(CITIES[b]);
  const w = centralAngle(a, b);
  const out: { lat: number; lon: number }[] = [];
  for (let k = 0; k <= steps; k++) {
    const f = k / steps;
    const s1 = w === 0 ? 1 - f : Math.sin((1 - f) * w) / Math.sin(w);
    const s2 = w === 0 ? f : Math.sin(f * w) / Math.sin(w);
    const [x, y, z] = [0, 1, 2].map((i) => s1 * p[i]! + s2 * q[i]!) as Vec;
    const lat = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
    let lon = (Math.atan2(y, x) * 180) / Math.PI;
    const prev = out.at(-1);
    if (prev) while (lon - prev.lon > 180) lon -= 360;
    if (prev) while (lon - prev.lon < -180) lon += 360;
    out.push({ lat, lon });
  }
  return out;
}
