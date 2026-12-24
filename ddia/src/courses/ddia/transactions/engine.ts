/**
 * A database small enough to run by hand, one operation at a time, so a student can choose how two
 * transactions interleave. Every row keeps its versions (MVCC). The isolation level decides which version
 * a read sees, which locks an operation takes, and when a transaction must abort. Language-free: the views
 * word the events.
 */

export type Level = "read-uncommitted" | "read-committed" | "snapshot" | "two-phase-locking" | "ssi";
export const LEVELS = ["read-uncommitted", "read-committed", "snapshot", "two-phase-locking", "ssi"] as const satisfies readonly Level[];

export type Key = string;
/** Transactions count from 1. Id 0 is the setup that wrote the first version of every row. */
export type TxId = number;
/** null means the row does not exist. */
export type Value = number | null;

export type Expr =
  /** What this transaction read for `readPlus`, plus `add`. The app does the math, as in read-modify-write. */
  | { readPlus: Key; add: number }
  /** The row's value plus `add`, computed inside the database, as in `UPDATE x SET v = v + 1`. */
  | { add: number }
  | { set: number };

export type Op =
  | { op: "read"; key: Key }
  /** Counts the rows among `keys` whose value is 1, as a search such as "doctors on call" does. */
  | { op: "count"; keys: readonly Key[] }
  /** With `when`, writes only if the last count lies in [min, max]. Otherwise the app skips the write. */
  | { op: "write"; key: Key; value: Expr; when?: { min?: number; max?: number } }
  | { op: "commit" };

export type Program = readonly Op[];

export type Version = {
  /** `${tx}.${attempt}`. Unique within a row, since one attempt writes a row at most once. */
  readonly id: string;
  readonly value: Value;
  readonly by: TxId;
  /** Place in the commit order, or null while its writer has not committed. */
  commit: number | null;
};

export type TxStatus = "idle" | "active" | "waiting" | "committed" | "aborted";
export type AbortReason = "deadlock" | "concurrent-update" | "stale-read";

/** What one finished operation did, as the transaction's column lists it. */
export type Done =
  | { op: "read"; key: Key; value: Value; dirty: boolean }
  | { op: "count"; n: number }
  | { op: "write"; key: Key; value: Value }
  | { op: "skip"; n: number }
  | { op: "commit" };

export type Tx = {
  readonly id: TxId;
  program: Program;
  /** Index of the next operation. */
  pc: number;
  status: TxStatus;
  /** Counts from 1 and grows on every restart. */
  attempt: number;
  /** The commit count when the attempt ran its first operation. Snapshot levels read as of this point. */
  snapshot: number | null;
  seen: Record<Key, Value>;
  count: number | null;
  reads: Key[];
  writes: Key[];
  waitingFor: { key: Key; holders: TxId[] } | null;
  done: Done[];
  abort: AbortReason | null;
};

export type Lock = { shared: TxId[]; exclusive: TxId | null };

export type Event =
  | { kind: "read"; tx: TxId; key: Key; value: Value; version: string; dirty: boolean }
  | { kind: "count"; tx: TxId; keys: readonly Key[]; n: number }
  | { kind: "write"; tx: TxId; key: Key; value: Value; version: string }
  | { kind: "skip"; tx: TxId; n: number }
  | { kind: "wait"; tx: TxId; key: Key; holders: readonly TxId[] }
  | { kind: "commit"; tx: TxId }
  | { kind: "abort"; tx: TxId; reason: AbortReason }
  | { kind: "retry"; tx: TxId };

export type Db = {
  readonly level: Level;
  rows: Record<Key, Version[]>;
  locks: Record<Key, Lock>;
  /** `txs[i].id === i + 1`. */
  txs: Tx[];
  commits: number;
  /** The rows each committed attempt wrote, for the SSI check. */
  history: { commit: number; writes: Key[] }[];
  /** What the last action did, in order. */
  events: Event[];
};

const reset = (t: Tx, program: Program, attempt: number) =>
  Object.assign(t, {
    program,
    pc: 0,
    status: "idle",
    attempt,
    snapshot: null,
    seen: {},
    count: null,
    reads: [],
    writes: [],
    waitingFor: null,
    done: [],
    abort: null,
  } satisfies Omit<Tx, "id">);

export function open(level: Level, rows: Readonly<Record<Key, Value>>, programs: readonly Program[]): Db {
  return {
    level,
    rows: Object.fromEntries(Object.entries(rows).map(([k, value]) => [k, [{ id: "0.0", value, by: 0, commit: 0 }]])),
    locks: {},
    txs: programs.map((p, i) => reset({ id: i + 1 } as Tx, p, 1)),
    commits: 0,
    history: [],
    events: [],
  };
}

const usesSnapshot = (l: Level) => l === "snapshot" || l === "ssi";

/** The newest committed version of a row. */
export function latest(db: Db, key: Key): Version {
  const vs = db.rows[key]!;
  for (let i = vs.length - 1; i >= 0; i--) if (vs[i]!.commit !== null) return vs[i]!;
  throw new Error(`row ${key} has no committed version`);
}

/** The version of `key` that a read by `t` sees under the database's level. */
export function visible(db: Db, t: Tx, key: Key): Version {
  const vs = db.rows[key]!;
  for (let i = vs.length - 1; i >= 0; i--) {
    const v = vs[i]!;
    if (v.commit === null) {
      if (v.by === t.id || db.level === "read-uncommitted") return v;
      continue;
    }
    if (usesSnapshot(db.level) && v.commit > t.snapshot!) continue;
    return v;
  }
  throw new Error(`row ${key} has no visible version`);
}

const blockersOf = (db: Db, t: Tx, key: Key, mode: "S" | "X"): TxId[] => {
  const l = db.locks[key];
  if (!l) return [];
  if (l.exclusive !== null && l.exclusive !== t.id) return [l.exclusive];
  return mode === "X" ? l.shared.filter((id) => id !== t.id) : [];
};

/** Takes `mode` locks on every key, or none of them. On a conflict, `t` starts or keeps waiting. */
function take(db: Db, t: Tx, keys: readonly Key[], mode: "S" | "X"): boolean {
  for (const key of keys) {
    const holders = blockersOf(db, t, key, mode);
    if (holders.length === 0) continue;
    if (t.status !== "waiting") db.events.push({ kind: "wait", tx: t.id, key, holders });
    t.status = "waiting";
    t.waitingFor = { key, holders };
    return false;
  }
  for (const key of keys) {
    const l = (db.locks[key] ??= { shared: [], exclusive: null });
    if (mode === "X") l.exclusive = t.id;
    else if (l.exclusive !== t.id && !l.shared.includes(t.id)) l.shared.push(t.id);
  }
  t.status = "active";
  t.waitingFor = null;
  return true;
}

function release(db: Db, t: Tx) {
  for (const l of Object.values(db.locks)) {
    l.shared = l.shared.filter((id) => id !== t.id);
    if (l.exclusive === t.id) l.exclusive = null;
  }
}

const remember = (list: Key[], ...keys: readonly Key[]) => {
  for (const k of keys) if (!list.includes(k)) list.push(k);
};

function abort(db: Db, t: Tx, reason: AbortReason) {
  for (const [key, vs] of Object.entries(db.rows)) db.rows[key] = vs.filter((v) => !(v.by === t.id && v.commit === null));
  release(db, t);
  t.status = "aborted";
  t.abort = reason;
  t.waitingFor = null;
  db.events.push({ kind: "abort", tx: t.id, reason });
}

function compute(db: Db, t: Tx, key: Key, e: Expr): Value {
  if ("set" in e) return e.set;
  if ("readPlus" in e) return (t.seen[e.readPlus] ?? 0) + e.add;
  remember(t.reads, key);
  return (visible(db, t, key).value ?? 0) + e.add;
}

/** Runs the operation at `t.pc`, or finds that it must wait or abort. */
function run(db: Db, t: Tx): "ran" | "blocked" | "aborted" {
  const op = t.program[t.pc]!;
  if (t.status === "idle") {
    t.status = "active";
    t.snapshot = db.commits;
  }
  const locking = db.level === "two-phase-locking";
  switch (op.op) {
    case "read": {
      if (locking && !take(db, t, [op.key], "S")) return "blocked";
      const v = visible(db, t, op.key);
      const dirty = v.commit === null && v.by !== t.id;
      t.seen[op.key] = v.value;
      remember(t.reads, op.key);
      t.done.push({ op: "read", key: op.key, value: v.value, dirty });
      db.events.push({ kind: "read", tx: t.id, key: op.key, value: v.value, version: v.id, dirty });
      break;
    }
    case "count": {
      if (locking && !take(db, t, op.keys, "S")) return "blocked";
      const n = op.keys.filter((k) => visible(db, t, k).value === 1).length;
      t.count = n;
      remember(t.reads, ...op.keys);
      t.done.push({ op: "count", n });
      db.events.push({ kind: "count", tx: t.id, keys: op.keys, n });
      break;
    }
    case "write": {
      const n = t.count ?? 0;
      if (op.when && (n < (op.when.min ?? -Infinity) || n > (op.when.max ?? Infinity))) {
        t.done.push({ op: "skip", n });
        db.events.push({ kind: "skip", tx: t.id, n });
        break;
      }
      if (!take(db, t, [op.key], "X")) return "blocked";
      const newest = latest(db, op.key);
      if (usesSnapshot(db.level) && newest.commit! > t.snapshot!) {
        abort(db, t, "concurrent-update");
        return "aborted";
      }
      const value = compute(db, t, op.key, op.value);
      const version = `${t.id}.${t.attempt}`;
      db.rows[op.key] = [...db.rows[op.key]!.filter((v) => v.id !== version), { id: version, value, by: t.id, commit: null }];
      remember(t.writes, op.key);
      t.done.push({ op: "write", key: op.key, value });
      db.events.push({ kind: "write", tx: t.id, key: op.key, value, version });
      break;
    }
    case "commit": {
      const stale =
        db.level === "ssi" &&
        t.writes.length > 0 &&
        db.history.some((h) => h.commit > t.snapshot! && h.writes.some((k) => t.reads.includes(k)));
      if (stale) {
        abort(db, t, "stale-read");
        return "aborted";
      }
      const commit = ++db.commits;
      for (const vs of Object.values(db.rows)) for (const v of vs) if (v.by === t.id && v.commit === null) v.commit = commit;
      db.history.push({ commit, writes: [...t.writes] });
      release(db, t);
      t.status = "committed";
      t.done.push({ op: "commit" });
      db.events.push({ kind: "commit", tx: t.id });
      break;
    }
  }
  t.pc++;
  return "ran";
}

/** Whether `start` waits, through a chain of waiting transactions, on itself. */
function deadlocked(db: Db, start: Tx): boolean {
  const seen = new Set<TxId>();
  const todo = [...(start.waitingFor?.holders ?? [])];
  while (todo.length > 0) {
    const id = todo.pop()!;
    if (id === start.id) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    todo.push(...(db.txs[id - 1]!.waitingFor?.holders ?? []));
  }
  return false;
}

/** Retries every waiting operation until none of them can make progress. */
function settle(db: Db) {
  for (let moved = true; moved; ) {
    moved = false;
    for (const t of db.txs) if (t.status === "waiting" && run(db, t) !== "blocked") moved = true;
  }
}

/** Runs transaction `id`'s next operation in place. Waiting, committed and aborted transactions do nothing. */
export function step(db: Db, id: TxId) {
  db.events = [];
  const t = db.txs[id - 1]!;
  if (t.status !== "idle" && t.status !== "active") return;
  // The database finds the deadlock and aborts the transaction whose request closed the cycle.
  if (run(db, t) === "blocked" && deadlocked(db, t)) abort(db, t, "deadlock");
  settle(db);
}

/** Starts transaction `id` again from its first operation, in place. It must not be running. */
export function restart(db: Db, id: TxId, program?: Program) {
  db.events = [];
  const t = db.txs[id - 1]!;
  if (t.status !== "aborted" && t.status !== "committed") throw new Error(`transaction ${id} is still running`);
  reset(t, program ?? t.program, t.attempt + 1);
  db.events.push({ kind: "retry", tx: id });
}

/** `step` on a copy. */
export function advance(db: Db, id: TxId): Db {
  const next = structuredClone(db);
  step(next, id);
  return next;
}

/** `restart` on a copy. */
export function retry(db: Db, id: TxId): Db {
  const next = structuredClone(db);
  restart(next, id);
  return next;
}

/** Drops versions and history that no running or future transaction can see. Keeps long runs small. */
export function prune(db: Db) {
  const running = db.txs.filter((t) => (t.status === "active" || t.status === "waiting") && t.snapshot !== null);
  const horizon = Math.min(db.commits, ...running.map((t) => t.snapshot!));
  for (const [key, vs] of Object.entries(db.rows)) {
    let from = 0;
    vs.forEach((v, i) => v.commit !== null && v.commit <= horizon && (from = i));
    if (from > 0) db.rows[key] = vs.slice(from);
  }
  db.history = db.history.filter((h) => h.commit > horizon);
}
