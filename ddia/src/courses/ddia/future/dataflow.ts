/**
 * A shop with three products, one database and three derived systems.
 *
 * In "log" mode, clients write only to the database. The database appends each write to its log in the order it
 * received them, and every derived system reads the log in that order at its own speed.
 * In "dual" mode, each client writes to all four systems itself, and each system applies writes in the order they
 * happen to arrive.
 *
 * Time moves in ticks. The world changes only through `step`.
 */

export const ITEMS = [0, 1, 2] as const;
export type Item = (typeof ITEMS)[number];
/** 0 is in stock, 1 is low, 2 is sold out. */
export type Status = 0 | 1 | 2;
export type Client = 0 | 1;
export type Mode = "log" | "dual";
export const CONSUMERS = ["cache", "search", "analytics"] as const;
export type Consumer = (typeof CONSUMERS)[number];
export type Target = "db" | Consumer;
export const TARGETS: readonly Target[] = ["db", ...CONSUMERS];

/** One status per item. `null` means the store holds nothing for that item. */
export type Table = readonly [Status | null, Status | null, Status | null];

export type Write = { readonly id: number; readonly client: Client; readonly item: Item; readonly status: Status };

export type Packet = {
  readonly write: Write;
  /** Where it flies from: a client, or the log entry at `write`'s offset. */
  readonly from: Client | "log";
  readonly to: Target;
  readonly sent: number;
  readonly arrive: number;
};

export type Store = {
  readonly table: Table;
  /** Log entries applied so far. Only used in log mode. */
  readonly offset: number;
  /** Next log entry to send. Runs ahead of `offset` by the packets in flight. */
  readonly reading: number;
  /** A wiped store reads nothing until it is rebuilt. */
  readonly paused: boolean;
  /** Replaying the log from the start, until it catches up. */
  readonly rebuilding: boolean;
  readonly lastRead: number;
};

export type World = {
  readonly mode: Mode;
  readonly tick: number;
  readonly nextId: number;
  readonly races: number;
  readonly db: Table;
  /** The database's change log. Empty in dual mode. */
  readonly log: readonly Write[];
  readonly stores: Readonly<Record<Consumer, Store>>;
  readonly packets: readonly Packet[];
  /** Records that differ, per store, from the last audit. Cleared by the next action. */
  readonly audit: Readonly<Record<Consumer, number>> | null;
  /** The newest writes the clients made, newest last. */
  readonly recent: readonly Write[];
};

export type Action =
  | { readonly type: "tick" }
  | { readonly type: "write"; readonly client: Client }
  | { readonly type: "race" }
  | { readonly type: "wipe"; readonly store: Consumer }
  | { readonly type: "corrupt"; readonly store: Consumer }
  | { readonly type: "rebuild"; readonly store: Consumer }
  | { readonly type: "audit" }
  | { readonly type: "reset"; readonly mode: Mode };

export const TICK_MS = 150;
/** Ticks a log entry takes to reach a derived system. */
export const TRAVEL = 3;
/** Ticks between two log reads. Analytics is the slowest reader. */
export const READ_PERIOD: Readonly<Record<Consumer, number>> = { cache: 1, search: 2, analytics: 3 };
/** Ticks from a client to each system for a single write. */
const WRITE_DELAY: Readonly<Record<Target, number>> = { db: 3, cache: 4, search: 5, analytics: 6 };
/**
 * Delays for the two writes of each race, [client 0, client 1], by target. Races take these in turn.
 * The first pattern makes the database and the cache see the writes in opposite orders.
 */
export const RACE_DELAYS: readonly Readonly<Record<Target, readonly [number, number]>>[] = [
  { db: [3, 4], cache: [5, 3], search: [4, 6], analytics: [7, 5] },
  { db: [4, 3], cache: [4, 5], search: [6, 4], analytics: [5, 7] },
  { db: [3, 4], cache: [4, 5], search: [5, 6], analytics: [6, 7] },
];
/** The lamp. Both clients write it during a race: client 0 marks it sold out, client 1 marks it in stock. */
export const RACE_ITEM: Item = 1;

const EMPTY: Table = [null, null, null];
const START: Table = [0, 1, 0];

const set = (t: Table, item: Item, s: Status | null): Table => t.map((v, i) => (i === item ? s : v)) as unknown as Table;
const apply = (t: Table, w: Write): Table => set(t, w.item, w.status);

/** What a store should hold after applying the first `upTo` log entries. */
export const replay = (log: readonly Write[], upTo = log.length): Table => log.slice(0, upTo).reduce(apply, EMPTY);

/** Records where two tables disagree. */
export const differences = (a: Table, b: Table) => ITEMS.filter((i) => a[i] !== b[i]).length;

/** Each derived system shows the same data in its own shape. */
export const searchView = (t: Table): readonly boolean[] => ITEMS.map((i) => t[i] === 0);
export const analyticsView = (t: Table): readonly [number, number, number] => [0, 1, 2].map((s) => t.filter((v) => v === s).length) as unknown as [number, number, number];

const store = (table: Table, offset: number): Store => ({ table, offset, reading: offset, paused: false, rebuilding: false, lastRead: -99 });

export function initial(mode: Mode): World {
  const log: Write[] = mode === "log" ? ITEMS.map((item) => ({ id: item, client: 0, item, status: START[item]! })) : [];
  const n = log.length;
  return {
    mode,
    tick: 0,
    nextId: ITEMS.length,
    races: 0,
    db: START,
    log,
    stores: { cache: store(START, n), search: store(START, n), analytics: store(START, n) },
    packets: [],
    audit: null,
    recent: [],
  };
}

/** Entries the store has not applied yet. Zero in dual mode, which keeps no log. */
export const lag = (w: World, c: Consumer) => (w.mode === "log" ? w.log.length - w.stores[c].offset : 0);

/** Records a store holds that are wrong for what it has read. In dual mode the database is the reference. */
export const corrupted = (w: World, c: Consumer) =>
  differences(w.stores[c].table, w.mode === "log" ? replay(w.log, w.stores[c].offset) : w.db);

/** Something is still moving, so the clock should keep ticking. */
export const busy = (w: World) => w.packets.length > 0 || CONSUMERS.some((c) => !w.stores[c].paused && lag(w, c) > 0);

/** Ticks a store needs to replay `entries` log entries from the start: log size divided by its read rate. */
export const rebuildTicks = (c: Consumer, entries: number) => (entries === 0 ? 0 : 1 + (entries - 1) * READ_PERIOD[c] + TRAVEL);

function send(w: World, write: Write, delays: Readonly<Record<Target, number>>): Packet[] {
  const to = w.mode === "log" ? (["db"] as const) : TARGETS;
  return to.map((t) => ({ write, from: write.client, to: t, sent: w.tick, arrive: w.tick + delays[t] }));
}

function advance(w: World): World {
  const tick = w.tick + 1;
  let { db, log, stores } = w;
  const landed = w.packets.filter((p) => p.arrive <= tick);
  for (const p of landed) {
    if (p.to === "db") {
      db = apply(db, p.write);
      if (w.mode === "log") log = [...log, p.write];
    } else {
      const s = stores[p.to];
      const offset = w.mode === "log" ? s.offset + 1 : s.offset;
      stores = { ...stores, [p.to]: { ...s, table: apply(s.table, p.write), offset, rebuilding: s.rebuilding && offset < log.length } };
    }
  }
  const packets = w.packets.filter((p) => p.arrive > tick);
  if (w.mode === "log")
    for (const c of CONSUMERS) {
      const s = stores[c];
      if (s.paused || s.reading >= log.length || tick - s.lastRead < READ_PERIOD[c]) continue;
      packets.push({ write: log[s.reading]!, from: "log", to: c, sent: tick, arrive: tick + TRAVEL });
      stores = { ...stores, [c]: { ...s, reading: s.reading + 1, lastRead: tick } };
    }
  return { ...w, tick, db, log, stores, packets };
}

function nextWrite(w: World, client: Client): Write {
  const item = ITEMS[w.nextId % ITEMS.length]!;
  const status = (((w.db[item] ?? 0) + 1) % 3) as Status;
  return { id: w.nextId, client, item, status };
}

/** Changes one store. A store that starts over also drops the log entries flying toward it. */
const withStore = (w: World, c: Consumer, s: Partial<Store>, startOver: boolean): World => ({
  ...w,
  stores: { ...w.stores, [c]: { ...w.stores[c], ...s } },
  packets: startOver ? w.packets.filter((p) => p.to !== c || p.from !== "log") : w.packets,
});

export function step(w: World, a: Action): World {
  if (a.type === "tick") return advance(w);
  const base = { ...w, audit: null };
  switch (a.type) {
    case "write": {
      const write = nextWrite(w, a.client);
      return { ...base, nextId: w.nextId + 1, packets: [...w.packets, ...send(w, write, WRITE_DELAY)], recent: [write] };
    }
    case "race": {
      const pattern = RACE_DELAYS[w.races % RACE_DELAYS.length]!;
      const writes: Write[] = [
        { id: w.nextId, client: 0, item: RACE_ITEM, status: 2 },
        { id: w.nextId + 1, client: 1, item: RACE_ITEM, status: 0 },
      ];
      const delays = (k: 0 | 1) => Object.fromEntries(TARGETS.map((t) => [t, pattern[t][k]])) as Record<Target, number>;
      const packets = [...w.packets, ...send(w, writes[0]!, delays(0)), ...send(w, writes[1]!, delays(1))];
      return { ...base, nextId: w.nextId + 2, races: w.races + 1, packets, recent: writes };
    }
    case "wipe":
      return withStore(base, a.store, { table: EMPTY, offset: 0, reading: 0, paused: true, rebuilding: false }, true);
    case "corrupt": {
      const t = w.stores[a.store].table;
      const broken = t.map((v, i) => (v === null || i === 1 ? v : (((v + 1) % 3) as Status))) as unknown as Table;
      return withStore(base, a.store, { table: broken }, false);
    }
    case "rebuild":
      if (w.mode === "dual") return base;
      return withStore(base, a.store, { table: EMPTY, offset: 0, reading: 0, paused: false, rebuilding: w.log.length > 0, lastRead: w.tick - 99 }, true);
    case "audit":
      return { ...w, audit: Object.fromEntries(CONSUMERS.map((c) => [c, corrupted(w, c)])) as Record<Consumer, number> };
    case "reset":
      return initial(a.mode);
  }
}

/** Runs ticks until nothing is moving, or `limit` ticks pass. */
export function settle(w: World, limit = 500): World {
  let out = w;
  for (let i = 0; i < limit && busy(out); i++) out = advance(out);
  return out;
}
