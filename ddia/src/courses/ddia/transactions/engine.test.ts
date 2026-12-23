import { describe, expect, it } from "vitest";
import { advance, open, prune, retry, step, visible, type Program } from "./engine";

const writeX = (n: number): Program => [{ op: "write", key: "x", value: { set: n } }, { op: "commit" }];
const readX: Program = [{ op: "read", key: "x" }, { op: "read", key: "x" }, { op: "commit" }];

describe("engine", () => {
  it("read committed hides a write until it commits (figure 7-4)", () => {
    let db = open("read-committed", { x: 2 }, [writeX(3), readX]);
    db = advance(db, 1);
    db = advance(db, 2);
    expect(db.events).toContainEqual(expect.objectContaining({ kind: "read", value: 2, dirty: false }));
    db = advance(advance(db, 1), 2);
    expect(db.events).toContainEqual(expect.objectContaining({ kind: "read", value: 3 }));
  });

  it("a snapshot keeps showing the old version after a newer one commits (figure 7-7)", () => {
    let db = open("snapshot", { x: 500 }, [writeX(400), readX]);
    db = advance(db, 2);
    db = advance(advance(db, 1), 1);
    db = advance(db, 2);
    expect(db.events).toContainEqual(expect.objectContaining({ kind: "read", value: 500, version: "0.0" }));
    expect(db.rows.x!.map((v) => v.value)).toEqual([500, 400]);
  });

  it("a second writer waits for the first one's lock, and goes on when it commits", () => {
    let db = open("read-committed", { x: 0 }, [writeX(1), writeX(2)]);
    db = advance(advance(db, 1), 2);
    expect(db.txs[1]!.status).toBe("waiting");
    expect(db.locks.x).toEqual({ shared: [], exclusive: 1 });
    db = advance(db, 1);
    expect(db.events.map((e) => e.kind)).toEqual(["commit", "write"]);
    expect(db.txs[1]!.status).toBe("active");
  });

  it("an abort removes the transaction's writes, and a retry starts it over", () => {
    let db = open("two-phase-locking", { x: 0 }, [readX.slice(0, 1).concat(writeX(1)), readX.slice(0, 1).concat(writeX(2))]);
    db = advance(advance(advance(db, 1), 2), 1);
    db = advance(db, 2);
    expect(db.txs[1]!).toMatchObject({ status: "aborted", abort: "deadlock" });
    expect(db.txs[0]!.status).toBe("active");
    db = retry(db, 2);
    expect(db.txs[1]!).toMatchObject({ status: "idle", pc: 0, attempt: 2 });
  });

  it("does not change the state it was given", () => {
    const db = open("snapshot", { x: 0 }, [writeX(1)]);
    advance(db, 1);
    expect(db.rows.x).toHaveLength(1);
  });

  it("pruning keeps every version a running snapshot can still see", () => {
    const db = open("snapshot", { x: 0 }, [readX, writeX(1), writeX(2)]);
    step(db, 1);
    for (const id of [2, 2, 3, 3]) step(db, id);
    prune(db);
    expect(visible(db, db.txs[0]!, "x").value).toBe(0);
    step(db, 1);
    step(db, 1);
    prune(db);
    expect(db.rows.x!.map((v) => v.value)).toEqual([2]);
  });
});
