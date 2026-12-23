/**
 * A tiny LSM-tree (DDIA pp. 76-79). Writes go to a sorted memtable. A full memtable is flushed to disk as a sorted
 * table (an SSTable) in level 0. When level 0 has too many tables, compaction merges them with level 1 into one table,
 * keeping only the newest version of each key and dropping deletions.
 */
export type Version = {
  readonly key: number;
  /** null is a tombstone, the marker a delete writes. */
  readonly value: number | null;
  /** Unique per write, so a view can follow one version as it moves from the memtable down the levels. */
  readonly seq: number;
};

export type SSTable = { readonly id: number; readonly entries: readonly Version[] };

export type LsmStats = {
  /** Writes the application asked for. */
  readonly userWrites: number;
  /** Entries written to disk: the write-ahead log, flushes and compactions. */
  readonly diskWrites: number;
  readonly flushes: number;
  readonly compactions: number;
};

export type Lsm = {
  readonly memtable: readonly Version[];
  /** Newest first. */
  readonly l0: readonly SSTable[];
  readonly l1: SSTable | null;
  readonly stats: LsmStats;
  readonly nextSeq: number;
  readonly nextTable: number;
};

export const MEMTABLE_LIMIT = 4;
export const L0_LIMIT = 3;

export const emptyLsm = (): Lsm => ({
  memtable: [],
  l0: [],
  l1: null,
  stats: { userWrites: 0, diskWrites: 0, flushes: 0, compactions: 0 },
  nextSeq: 1,
  nextTable: 1,
});

const sorted = (vs: Version[]) => vs.sort((a, b) => a.key - b.key);

/** Writes the memtable out as a new level-0 table. */
export function flush(lsm: Lsm): Lsm {
  if (lsm.memtable.length === 0) return lsm;
  const table: SSTable = { id: lsm.nextTable, entries: lsm.memtable };
  const s = lsm.stats;
  return {
    ...lsm,
    memtable: [],
    l0: [table, ...lsm.l0],
    nextTable: lsm.nextTable + 1,
    stats: { ...s, diskWrites: s.diskWrites + table.entries.length, flushes: s.flushes + 1 },
  };
}

/** Merges every level-0 table into level 1. The newest version of each key wins, and tombstones disappear. */
export function compact(lsm: Lsm): Lsm {
  if (lsm.l0.length === 0) return lsm;
  const newest = new Map<number, Version>();
  for (const t of [lsm.l1, ...[...lsm.l0].reverse()]) for (const v of t?.entries ?? []) newest.set(v.key, v);
  const entries = sorted([...newest.values()].filter((v) => v.value !== null));
  const s = lsm.stats;
  return {
    ...lsm,
    l0: [],
    l1: { id: lsm.nextTable, entries },
    nextTable: lsm.nextTable + 1,
    stats: { ...s, diskWrites: s.diskWrites + entries.length, compactions: s.compactions + 1 },
  };
}

/** Puts or deletes a key. A full memtable flushes, and a full level 0 compacts. */
export function write(lsm: Lsm, key: number, value: number | null): Lsm {
  const v: Version = { key, value, seq: lsm.nextSeq };
  const s = lsm.stats;
  let next: Lsm = {
    ...lsm,
    memtable: sorted([...lsm.memtable.filter((m) => m.key !== key), v]),
    nextSeq: lsm.nextSeq + 1,
    // Every write is first appended to the log on disk, so a crash cannot lose the memtable.
    stats: { ...s, userWrites: s.userWrites + 1, diskWrites: s.diskWrites + 1 },
  };
  if (next.memtable.length >= MEMTABLE_LIMIT) next = flush(next);
  if (next.l0.length > L0_LIMIT) next = compact(next);
  return next;
}

/**
 * What the student sees first: two flushed level-0 tables, and a memtable holding one value and one tombstone.
 * Key 7 has an old version in the older table and a newer one in the newer table.
 */
export const START_WRITES: readonly (readonly [key: number, value: number | null])[] = [
  [2, 41], [7, 18], [9, 63], [11, 25],
  [4, 50], [7, 72], [5, 33], [10, 88],
  [3, 57], [9, null],
];

export const startLsm = (): Lsm => START_WRITES.reduce((s, [key, value]) => write(s, key, value), emptyLsm());

/** Where a read looked. Tables whose Bloom filter says "not here" are skipped without reading them. */
export type Probe = { readonly where: "memtable" | number; readonly skipped: boolean; readonly found: Version | null };

export type ReadResult = { readonly value: number | null; readonly probes: readonly Probe[]; readonly tablesRead: number };

export function read(lsm: Lsm, key: number): ReadResult {
  const probes: Probe[] = [];
  const mem = lsm.memtable.find((v) => v.key === key) ?? null;
  probes.push({ where: "memtable", skipped: false, found: mem });
  if (mem) return { value: mem.value, probes, tablesRead: 0 };
  for (const t of [...lsm.l0, ...(lsm.l1 ? [lsm.l1] : [])]) {
    const hit = t.entries.find((v) => v.key === key) ?? null;
    // The Bloom filter here never gives false positives. Real ones sometimes say "maybe" for a missing key.
    probes.push({ where: t.id, skipped: hit === null, found: hit });
    if (hit) return { value: hit.value, probes, tablesRead: probes.filter((p) => p.where !== "memtable" && !p.skipped).length };
  }
  return { value: null, probes, tablesRead: 0 };
}

/** Entries stored on disk and in memory, against the number of keys that still have a value. */
export function spaceUsed(lsm: Lsm): { stored: number; live: number } {
  const all = [...lsm.memtable, ...lsm.l0.flatMap((t) => t.entries), ...(lsm.l1?.entries ?? [])];
  const newest = new Map<number, Version>();
  for (const v of all) if ((newest.get(v.key)?.seq ?? 0) < v.seq) newest.set(v.key, v);
  return { stored: all.length, live: [...newest.values()].filter((v) => v.value !== null).length };
}
