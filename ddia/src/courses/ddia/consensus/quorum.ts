/** Majority math and the time a leader in Tokyo waits for a majority of its followers to answer. */

export type Site = { readonly id: string; readonly lat: number; readonly lon: number };

export const LEADER_SITE: Site = { id: "tokyo", lat: 35.68, lon: 139.69 };

/** Follower sites, nearest first. Coordinates are city centers, and Ashburn, Virginia, for the US East Coast. */
export const FOLLOWER_SITES: readonly Site[] = [
  { id: "osaka", lat: 34.69, lon: 135.5 },
  { id: "seoul", lat: 37.57, lon: 126.98 },
  { id: "singapore", lat: 1.35, lon: 103.82 },
  { id: "sydney", lat: -33.87, lon: 151.21 },
  { id: "frankfurt", lat: 50.11, lon: 8.68 },
  { id: "virginia", lat: 39.04, lon: -77.49 },
];

export const CLUSTER_SIZES = [3, 4, 5, 6, 7] as const;
export type ClusterSize = (typeof CLUSTER_SIZES)[number];

const EARTH_KM = 6371;
/** Light in optical fiber covers about 200 km per millisecond, two thirds of its speed in a vacuum. */
export const FIBER_KM_PER_MS = 200;

export function greatCircleKm(a: Site, b: Site): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

/** The fastest a message can go there and back along a straight cable. Real cables are longer. */
export const roundTripMs = (s: Site) => (2 * greatCircleKm(LEADER_SITE, s)) / FIBER_KM_PER_MS;

export const majority = (n: number) => Math.floor(n / 2) + 1;
export const tolerated = (n: number) => Math.floor((n - 1) / 2);

export type Commit =
  | { readonly kind: "ok"; readonly ms: number; readonly slowest: string | null; readonly acks: number; readonly counted: readonly string[] }
  | { readonly kind: "stuck"; readonly up: number; readonly need: number };

/**
 * A write commits once a majority holds it. The leader counts itself, so it waits for the
 * (majority − 1) fastest working followers, and the slowest of those sets the time.
 */
export function commit(n: ClusterSize, down: ReadonlySet<string>): Commit {
  const followers = FOLLOWER_SITES.slice(0, n - 1).filter((s) => !down.has(s.id));
  const acks = majority(n) - 1;
  if (followers.length < acks) return { kind: "stuck", up: followers.length + 1, need: majority(n) };
  const sorted = followers.map((s) => ({ id: s.id, ms: roundTripMs(s) })).sort((a, b) => a.ms - b.ms);
  const slowest = sorted[acks - 1];
  return { kind: "ok", ms: slowest?.ms ?? 0, slowest: slowest?.id ?? null, acks, counted: sorted.slice(0, acks).map((s) => s.id) };
}
