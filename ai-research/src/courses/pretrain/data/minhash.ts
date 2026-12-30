import { rng } from "../../../lib/math";

/**
 * Near-duplicate detection as FineWeb does it (Penedo and others, 2024), at a small size: cut each text into
 * overlapping shingles, keep the smallest hash of the shingles under each of 112 hash functions, and call two texts
 * duplicates when all 8 hashes of any one of 14 bands agree.
 */
export const BANDS = 14;
export const ROWS = 8;
export const HASHES = BANDS * ROWS;

/** Groups of `n` units in a row. A text shorter than `n` is one shingle. */
export function shingles(units: readonly string[], n: number): Set<string> {
  const out = new Set<string>();
  if (units.length <= n) out.add(units.join(" "));
  for (let i = 0; i + n <= units.length; i++) out.add(units.slice(i, i + n).join(" "));
  return out;
}

/** Shared shingles divided by all shingles. 1 means the same set, 0 means nothing in common. */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  let shared = 0;
  for (const s of a) if (b.has(s)) shared++;
  const union = a.size + b.size - shared;
  return union === 0 ? 1 : shared / union;
}

/** FNV-1a, a fast 32-bit hash of a string. */
function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
/** MurmurHash3's last step. It spreads every input bit over the whole output. */
function mix(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** `count` different hash functions, each named by a random number drawn from `seed`. */
export const hashSeeds = (seed: number, count = HASHES): Uint32Array => {
  const rand = rng(seed);
  return Uint32Array.from({ length: count }, () => Math.floor(rand() * 2 ** 32));
};

/** For each hash function, the smallest hash over all the shingles. */
export function signature(set: ReadonlySet<string>, seeds: Uint32Array): Uint32Array {
  const out = new Uint32Array(seeds.length).fill(0xffffffff);
  for (const s of set) {
    const base = fnv(s);
    for (let i = 0; i < seeds.length; i++) {
      const h = mix(base ^ seeds[i]!);
      if (h < out[i]!) out[i] = h;
    }
  }
  return out;
}

/** Which hash functions gave both texts the same smallest hash. Their share estimates the Jaccard similarity. */
export const matches = (a: Uint32Array, b: Uint32Array): boolean[] => Array.from(a, (v, i) => v === b[i]);

/** The bands whose `rows` hashes all agree. One is enough to call the texts duplicates. */
export function bandsCaught(same: readonly boolean[], rows = ROWS): boolean[] {
  const out: boolean[] = [];
  for (let at = 0; at + rows <= same.length; at += rows) out.push(same.slice(at, at + rows).every(Boolean));
  return out;
}

/** The chance that two texts with Jaccard similarity `j` share at least one whole band. */
export const catchChance = (j: number, bands = BANDS, rows = ROWS) => 1 - (1 - j ** rows) ** bands;
