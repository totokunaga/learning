import type { Bi } from "../../../i18n";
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
  name: Bi;
  size: string;
  cycles: number;
  atLeast?: boolean;
  icon: string;
  /** Where this level sits in the homework analogy. */
  place: Bi;
};

export const MEMORY: Record<MemoryLevelId, MemoryLevel> = {
  registers: {
    name: { en: "Registers", ja: "レジスタ", fr: "Registres" },
    size: "≈1 KB",
    cycles: 1,
    icon: "📝",
    place: { en: "a note on your desk", ja: "机の上のメモ", fr: "une note sur votre bureau" },
  },
  l1: {
    name: { en: "L1 cache", ja: "L1キャッシュ", fr: "Cache L1" },
    size: "64 KB",
    cycles: 4,
    icon: "🗄️",
    place: { en: "your desk drawer", ja: "机の引き出し", fr: "le tiroir de votre bureau" },
  },
  l2: {
    name: { en: "L2 cache", ja: "L2キャッシュ", fr: "Cache L2" },
    size: "1 MB",
    cycles: 12,
    icon: "📚",
    place: { en: "the bookshelf", ja: "本棚", fr: "l’étagère" },
  },
  l3: {
    name: { en: "L3 cache", ja: "L3キャッシュ", fr: "Cache L3" },
    size: "32 MB",
    cycles: 40,
    icon: "🚪",
    place: { en: "the storeroom down the hall", ja: "廊下の先の物置", fr: "la réserve au bout du couloir" },
  },
  ram: {
    name: { en: "RAM", ja: "RAM", fr: "RAM" },
    size: "16 GB",
    cycles: 300,
    atLeast: true,
    icon: "🏛️",
    place: { en: "the library across town", ja: "町の反対側の図書館", fr: "la bibliothèque à l’autre bout de la ville" },
  },
  ssd: {
    name: { en: "SSD", ja: "SSD", fr: "SSD" },
    size: "1 TB",
    cycles: 100_000,
    icon: "✈️",
    place: { en: "a library in another city", ja: "別の町の図書館", fr: "une bibliothèque dans une autre ville" },
  },
};

export const HIERARCHY: readonly MemoryLevelId[] = ["registers", "l1", "l2", "l3", "ram", "ssd"];

export function humanTime(seconds: number): Bi {
  const say = (n: number, en: string, ja: string, fr: string): Bi => ({
    en: `about ${n} ${en}${n === 1 ? "" : "s"}`,
    ja: `約${n}${ja}`,
    fr: `environ ${n} ${fr}${n > 1 ? "s" : ""}`,
  });
  if (seconds < 90) {
    const n = Math.round(seconds);
    return { en: `${n} second${n === 1 ? "" : "s"}`, ja: `${n}秒`, fr: `${n} seconde${n > 1 ? "s" : ""}` };
  }
  if (seconds < 90 * 60) return say(Math.round(seconds / 60), "minute", "分", "minute");
  if (seconds < 48 * 3600) return say(Math.round(seconds / 3600), "hour", "時間", "heure");
  return say(Math.round(seconds / 86400), "day", "日", "jour");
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
