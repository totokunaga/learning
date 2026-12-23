import { latest, open, restart, step, type Db, type Event, type Level, type Program, type TxId, type Value } from "./engine";

/** Four pairs of transactions from chapter 7, each with the rule it can break. */
export type ScenarioId = "counter" | "transfer" | "doctors" | "booking";
export const SCENARIO_IDS = ["counter", "transfer", "doctors", "booking"] as const satisfies readonly ScenarioId[];

export type Anomaly = "dirty-read" | "read-skew" | "lost-update" | "write-skew" | "phantom";

type Scenario = {
  readonly rows: Readonly<Record<string, Value>>;
  readonly programs: readonly [Program, Program];
  /** Which anomaly broke the rule once both transactions committed, or null if the rule held. */
  readonly broken: (db: Db) => Anomaly | null;
};

const value = (db: Db, key: string) => latest(db, key).value;

const increment: Program = [
  { op: "read", key: "counter" },
  { op: "write", key: "counter", value: { readPlus: "counter", add: 1 } },
  { op: "commit" },
];

const offCall = (me: string): Program => [
  { op: "count", keys: ["alice", "bob"] },
  { op: "write", key: me, value: { set: 0 }, when: { min: 2 } },
  { op: "commit" },
];

const book = (me: string): Program => [
  { op: "count", keys: ["aliceBooking", "bobBooking"] },
  { op: "write", key: me, value: { set: 1 }, when: { max: 0 } },
  { op: "commit" },
];

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  // Figure 7-1: two clients add 1 to a counter at 42. The rule: it ends at 44.
  counter: {
    rows: { counter: 42 },
    programs: [increment, increment],
    broken: (db) => (value(db, "counter")! < 44 ? "lost-update" : null),
  },
  // Figure 7-6: $100 moves from account 2 to account 1 while Alice reads both. The rule: she sees $1,000.
  transfer: {
    rows: { account1: 500, account2: 500 },
    programs: [
      [
        { op: "write", key: "account2", value: { add: -100 } },
        { op: "write", key: "account1", value: { add: 100 } },
        { op: "commit" },
      ],
      [{ op: "read", key: "account1" }, { op: "read", key: "account2" }, { op: "commit" }],
    ],
    broken: (db) => {
      const reads = db.txs[1]!.done.flatMap((d) => (d.op === "read" ? [d] : []));
      if (reads.reduce((sum, r) => sum + (r.value ?? 0), 0) === 1000) return null;
      return reads.some((r) => r.dirty) ? "dirty-read" : "read-skew";
    },
  },
  // Figure 7-8: Alice and Bob both ask to go off call. The rule: at least one doctor stays on call.
  doctors: {
    rows: { alice: 1, bob: 1 },
    programs: [offCall("alice"), offCall("bob")],
    broken: (db) => (value(db, "alice")! + value(db, "bob")! === 0 ? "write-skew" : null),
  },
  // Example 7-2: Alice and Bob both book room 123 for noon. The rule: at most one booking.
  booking: {
    rows: { aliceBooking: null, bobBooking: null },
    programs: [book("aliceBooking"), book("bobBooking")],
    broken: (db) => (value(db, "aliceBooking") === 1 && value(db, "bobBooking") === 1 ? "phantom" : null),
  },
};

export const begin = (id: ScenarioId, level: Level): Db => open(level, SCENARIOS[id].rows, SCENARIOS[id].programs);

export const finished = (db: Db) => db.txs.every((t) => t.status === "committed");

/** Every way to interleave `a` steps of transaction 1 with `b` steps of transaction 2, as who moves next. */
export function orders(a: number, b: number): TxId[][] {
  if (a === 0) return [Array<TxId>(b).fill(2)];
  if (b === 0) return [Array<TxId>(a).fill(1)];
  return [...orders(a - 1, b).map((o) => [1, ...o]), ...orders(a, b - 1).map((o) => [2, ...o])];
}

/**
 * One client's turn, in place. A waiting client's turn passes, since its request is already in. An aborted
 * client starts over and runs its first step. Returns what happened.
 */
export function turn(db: Db, who: TxId): Event[] {
  const events: Event[] = [];
  if (db.txs[who - 1]!.status === "aborted") {
    restart(db, who);
    events.push(...db.events);
  }
  step(db, who);
  events.push(...db.events);
  return events;
}

/** Plays `order` from the start. `last` is what the final turn did. */
export function replay(id: ScenarioId, level: Level, order: readonly TxId[]): { db: Db; last: Event[]; all: Event[] } {
  const db = begin(id, level);
  const all: Event[] = [];
  let last: Event[] = [];
  for (const who of order) all.push(...(last = turn(db, who)));
  return { db, last, all };
}

/** Plays `order` the way two real clients would, then lets both finish. */
export function play(id: ScenarioId, level: Level, order: readonly TxId[]): { db: Db; events: Event[] } {
  const { db, all: events } = replay(id, level, order);
  for (let guard = 0; !finished(db); guard++) {
    if (guard > 50) throw new Error(`${id} under ${level} never finished`);
    for (const t of db.txs) if (t.status !== "committed") events.push(...turn(db, t.id));
  }
  return { db, events };
}

export type Survey = { orders: number; broken: number; aborted: number; waited: number };

/** Plays every order of the two transactions' steps and counts how many break the rule, abort, or wait. */
export function survey(id: ScenarioId, level: Level): Survey {
  const [p1, p2] = SCENARIOS[id].programs;
  const all = orders(p1.length, p2.length);
  const runs = all.map((o) => play(id, level, o));
  return {
    orders: all.length,
    broken: runs.filter((r) => SCENARIOS[id].broken(r.db) !== null).length,
    aborted: runs.filter((r) => r.events.some((e) => e.kind === "abort")).length,
    waited: runs.filter((r) => r.events.some((e) => e.kind === "wait")).length,
  };
}
