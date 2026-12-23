/**
 * Node 3's quartz clock runs slow by `driftPpm` parts per million. NTP sets it right every `syncS` seconds.
 * Node 1's clock is exact. Client A writes x = 1 on node 1, and client B writes x = 2 on node 3 `GAP_MS` later.
 * Last write wins keeps the write with the bigger timestamp (DDIA chapter 8, pages 291 and 292).
 */

/** How long after client A's write client B writes. */
export const GAP_MS = 3;
/** The timestamp node 1 gives client A's write, in seconds, as in the book's figure 8-3. */
export const BASE_S = 42;
/** Google assumes this much drift for its servers (DDIA page 289). */
export const GOOGLE_PPM = 200;
/** Sync intervals the student can pick: Spanner's 30 s poll, ntpd's longest default poll of 1,024 s, and once a day. */
export const SYNCS_S = [30, 1024, 86_400] as const;

/** How far node 3's clock has fallen behind, in ms, `sinceSyncS` seconds after a sync. */
export const offsetMs = (driftPpm: number, sinceSyncS: number) => (driftPpm * sinceSyncS) / 1000;

/** The largest offset, reached just before the next sync. */
export const worstSkewMs = (driftPpm: number, syncS: number) => offsetMs(driftPpm, syncS);

/** The timestamps both writes get when B writes `sinceSyncS` seconds after node 3's last sync. */
export function stamps(driftPpm: number, sinceSyncS: number) {
  const a = BASE_S;
  const b = BASE_S + (GAP_MS - offsetMs(driftPpm, sinceSyncS)) / 1000;
  return { a, b, winner: b > a ? ("b" as const) : b < a ? ("a" as const) : ("tie" as const) };
}

/** The share of moments at which last write wins keeps x = 1 and silently drops B's later x = 2. */
export function lostShare(driftPpm: number, syncS: number): number {
  const worst = worstSkewMs(driftPpm, syncS);
  return worst <= GAP_MS ? 0 : 1 - GAP_MS / worst;
}
