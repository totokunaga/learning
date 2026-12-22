import type { Availability } from "../shared/availability";

/** The kinds of part a student can add to the chain, in the order the buttons show them. */
export const PART_KINDS = ["dns", "web", "db", "login", "payments", "storage", "search", "email"] as const;
export type PartKind = (typeof PART_KINDS)[number];

/**
 * Sends one request through parts in series. Each part works with chance `a`.
 * Returns the index of the first part that was down, or null when the request passed them all.
 */
export function trip(parts: readonly Availability[], rand: () => number): number | null {
  for (let i = 0; i < parts.length; i++) if (rand() >= parts[i]!) return i;
  return null;
}

/** A small seeded random number generator (mulberry32), so a run can be repeated. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
