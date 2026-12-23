import { describe, expect, it } from "vitest";
import { LEVELS, type Level } from "./engine";
import { SCENARIO_IDS, SCENARIOS, play, survey, type ScenarioId } from "./scenarios";

const final = (id: ScenarioId, level: Level, order: number[]) => {
  const { db, events } = play(id, level, order);
  return { db, events, broken: SCENARIOS[id].broken(db) };
};
const value = (db: ReturnType<typeof play>["db"], key: string) => db.rows[key]!.filter((v) => v.commit !== null).at(-1)!.value;

describe("which isolation level stops which race condition (book pp. 233-266)", () => {
  // true means some order of the steps breaks the rule.
  const breaks: Record<ScenarioId, Record<Level, boolean>> = {
    counter: { "read-uncommitted": true, "read-committed": true, snapshot: false, "two-phase-locking": false, ssi: false },
    transfer: { "read-uncommitted": true, "read-committed": true, snapshot: false, "two-phase-locking": false, ssi: false },
    doctors: { "read-uncommitted": true, "read-committed": true, snapshot: true, "two-phase-locking": false, ssi: false },
    booking: { "read-uncommitted": true, "read-committed": true, snapshot: true, "two-phase-locking": false, ssi: false },
  };

  for (const id of SCENARIO_IDS)
    for (const level of LEVELS)
      it(`${id} under ${level} ${breaks[id][level] ? "can" : "never"} break the rule`, () => {
        const s = survey(id, level);
        expect(s.orders).toBe(20);
        expect(s.broken > 0).toBe(breaks[id][level]);
      });

  it("running the transactions one after the other never breaks a rule, at any level", () => {
    for (const id of SCENARIO_IDS)
      for (const level of LEVELS) {
        expect(final(id, level, [1, 1, 1, 2, 2, 2]).broken).toBeNull();
        expect(final(id, level, [2, 2, 2, 1, 1, 1]).broken).toBeNull();
      }
  });

  it("serializable levels pay with waits or aborts instead", () => {
    expect(survey("doctors", "two-phase-locking").waited).toBeGreaterThan(0);
    expect(survey("doctors", "ssi")).toMatchObject({ waited: 0 });
    expect(survey("doctors", "ssi").aborted).toBeGreaterThan(0);
  });
});

describe("the book's figures, step by step", () => {
  it("figure 7-1: read committed loses one of two increments", () => {
    const { db, broken } = final("counter", "read-committed", [1, 2, 1, 2, 1, 2]);
    expect(value(db, "counter")).toBe(43);
    expect(broken).toBe("lost-update");
  });

  it("snapshot isolation aborts the second writer, and its retry reaches 44", () => {
    const { db, events } = final("counter", "snapshot", [1, 2, 1, 2, 1, 2]);
    expect(events).toContainEqual({ kind: "abort", tx: 2, reason: "concurrent-update" });
    expect(value(db, "counter")).toBe(44);
  });

  it("two-phase locking turns the same order into a deadlock", () => {
    const { db, events } = final("counter", "two-phase-locking", [1, 2, 1, 2, 1, 2]);
    expect(events).toContainEqual({ kind: "abort", tx: 2, reason: "deadlock" });
    expect(value(db, "counter")).toBe(44);
  });

  it("figure 7-6: under read committed, Alice sees $900", () => {
    const { db, broken } = final("transfer", "read-committed", [2, 1, 1, 1, 2, 2]);
    expect(db.txs[1]!.done.filter((d) => d.op === "read").map((d) => d.op === "read" && d.value)).toEqual([500, 400]);
    expect(broken).toBe("read-skew");
  });

  it("read uncommitted lets Alice read the transfer before it commits", () => {
    const { db, broken } = final("transfer", "read-uncommitted", [1, 2, 2, 1, 1, 2]);
    expect(db.txs[1]!.done[1]).toEqual({ op: "read", key: "account2", value: 400, dirty: true });
    expect(broken).toBe("dirty-read");
  });

  it("snapshot isolation shows Alice the balances as of her first read", () => {
    const { db } = final("transfer", "snapshot", [2, 1, 1, 1, 2, 2]);
    expect(db.txs[1]!.done.filter((d) => d.op === "read").map((d) => d.op === "read" && d.value)).toEqual([500, 500]);
  });

  it("figure 7-8: snapshot isolation lets both doctors go off call", () => {
    const { db, broken } = final("doctors", "snapshot", [1, 2, 1, 2, 1, 2]);
    expect([value(db, "alice"), value(db, "bob")]).toEqual([0, 0]);
    expect(broken).toBe("write-skew");
  });

  it("figure 7-11: SSI commits the first doctor and aborts the second, whose retry stays on call", () => {
    const { db, events } = final("doctors", "ssi", [1, 2, 1, 2, 1, 2]);
    expect(events).toContainEqual({ kind: "abort", tx: 2, reason: "stale-read" });
    expect([value(db, "alice"), value(db, "bob")]).toEqual([0, 1]);
  });

  it("example 7-2: snapshot isolation books the room twice, and 2PL locks rows that do not exist yet", () => {
    expect(final("booking", "snapshot", [1, 2, 1, 2, 1, 2]).broken).toBe("phantom");
    const locked = final("booking", "two-phase-locking", [1, 2, 1, 2, 1, 2]);
    expect(locked.events).toContainEqual({ kind: "abort", tx: 2, reason: "deadlock" });
    expect([value(locked.db, "aliceBooking"), value(locked.db, "bobBooking")]).toEqual([1, null]);
  });
});
