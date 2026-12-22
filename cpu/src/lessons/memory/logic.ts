import { GATES } from "../gates/logic";

export type LatchInputs = { set: boolean; reset: boolean };

/** Every wire inside the latch: Q = (S OR Q) AND (NOT R). */
export type LatchWires = { orOut: boolean; notReset: boolean; q: boolean };

export const LATCH_START: LatchWires = { orOut: false, notReset: true, q: false };

/** One gate delay. Each gate computes its output from the wires as they were one tick ago. */
export function latchTick(w: LatchWires, { set, reset }: LatchInputs): LatchWires {
  return { orOut: GATES.OR.fn(set, w.q), notReset: !reset, q: GATES.AND.fn(w.orOut, w.notReset) };
}

export function isSettled(w: LatchWires, inputs: LatchInputs): boolean {
  const next = latchTick(w, inputs);
  return next.orOut === w.orOut && next.notReset === w.notReset && next.q === w.q;
}

export type MemoryLevelId = "registers" | "l1" | "l2" | "l3" | "ram" | "ssd";

export type MemoryLevel = {
  name: string;
  size: string;
  cycles: number;
  atLeast?: boolean;
  icon: string;
  place: string;
};

export const MEMORY: Record<MemoryLevelId, MemoryLevel> = {
  registers: { name: "Registers", size: "≈1 KB", cycles: 1, icon: "📝", place: "a note on your desk" },
  l1: { name: "L1 cache", size: "64 KB", cycles: 4, icon: "🗄️", place: "your desk drawer" },
  l2: { name: "L2 cache", size: "1 MB", cycles: 12, icon: "📚", place: "the bookshelf" },
  l3: { name: "L3 cache", size: "32 MB", cycles: 40, icon: "🚪", place: "the storeroom down the hall" },
  ram: { name: "RAM", size: "16 GB", cycles: 100, atLeast: true, icon: "🏛️", place: "the library across town" },
  ssd: { name: "SSD", size: "1 TB", cycles: 100_000, icon: "✈️", place: "a library in another city" },
};

export const HIERARCHY: readonly MemoryLevelId[] = ["registers", "l1", "l2", "l3", "ram", "ssd"];

export function humanTime(seconds: number): string {
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  if (seconds < 90) return plural(Math.round(seconds), "second");
  if (seconds < 90 * 60) return `about ${plural(Math.round(seconds / 60), "minute")}`;
  if (seconds < 48 * 3600) return `about ${plural(Math.round(seconds / 3600), "hour")}`;
  return `about ${plural(Math.round(seconds / 86400), "day")}`;
}

export type CacheLine = { address: number; lastUsed: number };
export type Cache = { lines: readonly (CacheLine | null)[]; clock: number };
export type CacheAccess = { hit: boolean; slot: number; evicted: number | null; cycles: number };

export function emptyCache(slots: number): Cache {
  return { lines: Array.from({ length: slots }, () => null), clock: 0 };
}

export function readCache(cache: Cache, address: number): { cache: Cache; access: CacheAccess } {
  const clock = cache.clock + 1;
  const found = cache.lines.findIndex((l) => l?.address === address);
  const hit = found >= 0;
  const slot = hit ? found : victim(cache.lines);
  const lines = cache.lines.map((l, i) => (i === slot ? { address, lastUsed: clock } : l));
  return {
    cache: { lines, clock },
    access: {
      hit,
      slot,
      evicted: hit ? null : (cache.lines[slot]?.address ?? null),
      cycles: hit ? MEMORY.l1.cycles : MEMORY.l1.cycles + MEMORY.ram.cycles,
    },
  };
}

function victim(lines: readonly (CacheLine | null)[]): number {
  const empty = lines.indexOf(null);
  if (empty >= 0) return empty;
  return lines.reduce((best, l, i) => (l!.lastUsed < lines[best]!.lastUsed ? i : best), 0);
}

export function ramValue(address: number): number {
  return ((address * 37 + 11) % 90) + 10;
}
