import { latest, open, prune, restart, step, type Program } from "./engine";

/**
 * A load test on the engine. `clients` clients each run transactions back to back for `ms` milliseconds.
 * Every transaction reads two random rows out of `rows` and adds 1 to the first. One operation takes 1 ms,
 * about one round trip to the database. A client whose transaction aborts waits a random time, which doubles
 * with each abort in a row, then runs it again (exponential backoff, book p. 232).
 */
export type LoadLevel = "read-committed" | "two-phase-locking" | "ssi";
export const LOAD_LEVELS = ["read-committed", "two-phase-locking", "ssi"] as const satisfies readonly LoadLevel[];

export type Load = { level: LoadLevel; clients: number; rows: number; ms?: number; seed?: number };

export type LoadResult = {
  /** Transactions committed per second. */
  perSecond: number;
  /** Percent of attempts that aborted. */
  abortRate: number;
  /** 99th percentile of the time from a transaction's first try to its commit, in ms. */
  p99: number;
  /** Increments that vanished, per 100 commits. Every commit added 1, so the rows should sum to the commits. */
  lostPer100: number;
};

/** Small, fast and seeded, so every run of the same load gives the same numbers. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function measure({ level, clients, rows, ms = 2000, seed = 7 }: Load): LoadResult {
  const random = mulberry32(seed);
  const keys = Array.from({ length: rows }, (_, i) => `r${i}`);
  const next = (): Program => {
    const a = keys[Math.floor(random() * rows)]!;
    const others = keys.filter((k) => k !== a);
    const b = others[Math.floor(random() * others.length)];
    return [
      { op: "read", key: a },
      ...(b ? [{ op: "read", key: b } as const] : []),
      { op: "write", key: a, value: { readPlus: a, add: 1 } },
      { op: "commit" },
    ];
  };
  const db = open(level, Object.fromEntries(keys.map((k) => [k, 0])), Array.from({ length: clients }, next));
  const began = Array<number>(clients).fill(0);
  const tries = Array<number>(clients).fill(0);
  const sleep = Array<number>(clients).fill(0);
  const latencies: number[] = [];
  let committed = 0;
  let aborted = 0;

  for (let now = 0; now < ms; now++) {
    // Each millisecond every client that is neither waiting nor backing off sends one operation.
    // The order rotates for fairness.
    for (let k = 0; k < clients; k++) {
      const i = (now + k) % clients;
      if (db.txs[i]!.status !== "waiting" && sleep[i]! <= now) step(db, i + 1);
    }
    db.txs.forEach((t, i) => {
      if (t.status === "committed") {
        committed++;
        latencies.push(now + 1 - began[i]!);
        began[i] = now + 1;
        tries[i] = 0;
        restart(db, t.id, next());
      } else if (t.status === "aborted") {
        aborted++;
        tries[i]!++;
        sleep[i] = now + 1 + Math.floor(random() * 2 ** Math.min(tries[i]!, 6));
        restart(db, t.id);
      }
    });
    if (now % 64 === 0) prune(db);
  }

  const sum = keys.reduce((s, k) => s + latest(db, k).value!, 0);
  latencies.sort((x, y) => x - y);
  return {
    perSecond: Math.round((committed * 1000) / ms),
    abortRate: committed + aborted === 0 ? 0 : Math.round((1000 * aborted) / (committed + aborted)) / 10,
    p99: latencies.length === 0 ? 0 : latencies[Math.ceil(latencies.length * 0.99) - 1]!,
    lostPer100: committed === 0 ? 0 : Math.round((100 * (committed - sum)) / committed),
  };
}
