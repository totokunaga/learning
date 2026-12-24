/**
 * A tiny social network for the home timeline example (Twitter, November 2012, DDIA pp. 11-13).
 * User 0 is a celebrity that everyone follows. Users 1..RING sit in a ring and each follows three others.
 */
export const RING = 24;
export const CELEBRITY = 0;
export const ANA = 1;
/** The shared table of all posts, used when timelines are built at read time. */
export const STORE = -1;

export type UserId = number;
export type Approach = "read" | "write" | "hybrid";
export const APPROACHES: readonly Approach[] = ["read", "write", "hybrid"];

const ring = (i: number) => ((((i - 1) % RING) + RING) % RING) + 1;

/** Who `u` follows: the celebrity, both ring neighbours, and the user opposite. The celebrity follows nobody. */
export function followees(u: UserId): UserId[] {
  if (u === CELEBRITY) return [];
  return [CELEBRITY, ring(u - 1), ring(u + 1), ring(u + RING / 2)];
}

export function followers(u: UserId): UserId[] {
  const out: UserId[] = [];
  for (let v = 1; v <= RING; v++) if (followees(v).includes(u)) out.push(v);
  return out;
}

/** Posts from celebrities skip fan-out in the hybrid approach. */
export const isCelebrity = (u: UserId) => u === CELEBRITY;

/** One packet the view flies: a post going into storage, a copy going into a timeline, or a lookup at read time. */
export type Hop = { readonly from: UserId; readonly to: UserId; readonly kind: "store" | "deliver" | "fetch" };

export type Work = { readonly writes: number; readonly reads: number; readonly hops: readonly Hop[] };

const work = (hops: Hop[], writes: number, reads: number): Work => ({ hops, writes, reads });

/** Work done when `poster` posts. */
export function post(approach: Approach, poster: UserId): Work {
  const fanOut = approach === "write" || (approach === "hybrid" && !isCelebrity(poster));
  if (!fanOut) return work([{ from: poster, to: STORE, kind: "store" }], 1, 0);
  const hops = followers(poster).map((to): Hop => ({ from: poster, to, kind: "deliver" }));
  return work(hops, hops.length, 0);
}

/** Work done when `reader` opens their home timeline. */
export function read(approach: Approach, reader: UserId): Work {
  const lookups =
    approach === "read" ? followees(reader) : approach === "hybrid" ? followees(reader).filter(isCelebrity) : [];
  const hops = lookups.map((from): Hop => ({ from, to: reader, kind: "fetch" }));
  // With fan-out, the reader's own timeline is one more read: the precomputed list.
  const own = approach === "read" ? 0 : 1;
  return work(hops, 0, hops.length + own);
}

/** Twitter's published load parameters, November 2012 (DDIA p. 11-12). */
export const TWITTER_2012 = {
  postsPerSecond: 4_600,
  peakPostsPerSecond: 12_000,
  timelineReadsPerSecond: 300_000,
  averageFollowers: 75,
  mostFollowers: 30_000_000,
} as const;

/** Writes per second into timelines when every post fans out to `followers` timelines. */
export const fanOutWrites = (postsPerSecond: number, followers: number) => postsPerSecond * followers;
