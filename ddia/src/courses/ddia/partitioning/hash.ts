/** 32-bit FNV-1a, the hash family Voldemort uses to pick partitions (DDIA p.203). Same input, same output, in every process. */
export function fnv1a32(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export const HASH_SPACE = 65_536;

/** The top 16 bits of FNV-1a, a number from 0 to 65,535 that is short enough to show a student. */
export const hash16 = (key: string) => fnv1a32(key) >>> 16;

/** The partition that owns `hash` when `partitions` equal hash ranges cover 0 to 65,535. */
export const hashRange = (hash: number, partitions: number) => Math.floor((hash * partitions) / HASH_SPACE);
