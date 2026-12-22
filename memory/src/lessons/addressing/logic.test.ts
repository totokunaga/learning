import { describe, expect, it } from "vitest";
import {
  BUS_STEPS,
  CELLS,
  CLOSED_BANK,
  COLS,
  IDLE_RUN,
  LINE_BYTES,
  access,
  addressBits,
  beatEdge,
  bytesReceived,
  enqueue,
  flipBit,
  joinAddress,
  openRow,
  readCell,
  runQueue,
  splitAddress,
  tickRun,
  type Run,
} from "./logic";

describe("finding a cell", () => {
  it("splits a 7-bit address into 1 bank bit, 3 row bits, and 3 column bits", () => {
    expect(splitAddress(0b1_010_011)).toEqual({ bank: 1, row: 2, col: 3 });
    expect(splitAddress(0)).toEqual({ bank: 0, row: 0, col: 0 });
    expect(splitAddress(127)).toEqual({ bank: 1, row: 7, col: 7 });
  });

  it("gives every one of the 128 cells its own address", () => {
    const seen = new Set<string>();
    for (let a = 0; a < CELLS; a++) {
      const at = splitAddress(a);
      expect(joinAddress(at)).toBe(a);
      seen.add(`${at.bank}/${at.row}/${at.col}`);
    }
    expect(seen.size).toBe(128);
  });

  it("shows the address bits from the top, grouped as bank, row, column", () => {
    const bits = addressBits(0b1_010_011);
    expect(bits.map((b) => b.bit).join("")).toBe("1010011");
    expect(bits.map((b) => b.field)).toEqual(["bank", "row", "row", "row", "col", "col", "col"]);
  });

  it("flipping the top bit moves to the same row and column in the other bank", () => {
    expect(splitAddress(flipBit(0b0_101_110, 6))).toEqual({ bank: 1, row: 5, col: 6 });
  });

  it("copies the whole row into the row buffer and returns the bit in the chosen column", () => {
    const r = readCell(0b0_100_101);
    expect(r.rowBuffer).toHaveLength(COLS);
    expect(r.bit).toBe(r.rowBuffer[5]);
    expect(readCell(0b0_100_000).rowBuffer).toEqual(r.rowBuffer);
  });

  it("stores a mix of 0s and 1s in every row, so each row looks different", () => {
    for (let a = 0; a < CELLS; a += COLS) {
      const { rowBuffer } = readCell(a);
      expect(rowBuffer).toContain(0);
      expect(rowBuffer).toContain(1);
    }
  });
});

describe("row hits and misses", () => {
  it("activates then reads on an empty bank", () => {
    const a = access(CLOSED_BANK, 3);
    expect(a.kind).toBe("empty");
    expect(a.commands).toEqual(["activate", "read"]);
    expect(a.ns).toBe(28);
    expect(a.next.open).toBe(3);
  });

  it("only reads when the row is already open", () => {
    const a = access({ open: 3 }, 3);
    expect(a.kind).toBe("hit");
    expect(a.commands).toEqual(["read"]);
    expect(a.ns).toBe(14);
  });

  it("closes the old row first on a miss", () => {
    const a = access({ open: 3 }, 6);
    expect(a.kind).toBe("miss");
    expect(a.commands).toEqual(["precharge", "activate", "read"]);
    expect(a.ns).toBe(42);
    expect(a.next.open).toBe(6);
  });

  it("six reads in one row take far less time than six reads that jump between rows", () => {
    const same = runQueue(CLOSED_BANK, [3, 3, 3, 3, 3, 3]);
    const jumping = runQueue(CLOSED_BANK, [3, 6, 1, 6, 3, 1]);
    expect(same.accesses.map((a) => a.kind)).toEqual(["empty", "hit", "hit", "hit", "hit", "hit"]);
    expect(jumping.accesses.map((a) => a.kind)).toEqual(["empty", "miss", "miss", "miss", "miss", "miss"]);
    expect(same.ns).toBe(98);
    expect(jumping.ns).toBe(238);
  });
});

describe("playing a queue of reads one command at a time", () => {
  const finish = (run: Run) => {
    const seen: (number | null)[] = [];
    for (let i = 0; i < 100 && run.current; i++) {
      seen.push(openRow(run));
      run = tickRun(run);
    }
    return { run, seen };
  };

  it("ends with the same reads and total time as running the queue at once", () => {
    const rows = [3, 6, 6, 1];
    const { run } = finish(enqueue(IDLE_RUN, rows));
    const expected = runQueue(CLOSED_BANK, rows);
    expect(run.done.map((a) => a.kind)).toEqual(expected.accesses.map((a) => a.kind));
    expect(run.done.reduce((s, a) => s + a.ns, 0)).toBe(expected.ns);
    expect(run.bank.open).toBe(1);
  });

  it("shows the row buffer empty during a precharge, then holding the new row", () => {
    const { seen } = finish(enqueue({ ...IDLE_RUN, bank: { open: 3 } }, [6]));
    expect(seen).toEqual([null, 6, 6]);
  });

  it("adds reads to the end of the queue while one is still running", () => {
    let run = enqueue(IDLE_RUN, [2]);
    run = enqueue(run, [2, 5]);
    expect(run.current?.access.row).toBe(2);
    expect(run.queue).toEqual([2, 5]);
    expect(finish(run).run.done.map((a) => a.kind)).toEqual(["empty", "hit", "miss"]);
  });
});

describe("the burst over the bus", () => {
  it("delivers 8 transfers of 8 bytes, one 64-byte cache line", () => {
    expect(BUS_STEPS.filter((s) => s.kind === "beat")).toHaveLength(8);
    expect(bytesReceived(BUS_STEPS.length - 1)).toBe(64);
    expect(LINE_BYTES).toBe(64);
  });

  it("sends no data before the row is open and the column is chosen", () => {
    const firstBeat = BUS_STEPS.findIndex((s) => s.kind === "beat");
    expect(BUS_STEPS.slice(0, firstBeat).map((s) => s.kind)).toEqual(["activate", "read", "wait"]);
    expect(bytesReceived(firstBeat - 1)).toBe(0);
    expect(bytesReceived(firstBeat)).toBe(8);
  });

  it("uses both edges of the clock, so 8 transfers take 4 clock ticks", () => {
    const edges = Array.from({ length: 8 }, (_, b) => beatEdge(b));
    expect(edges.map((e) => e.edge)).toEqual(["rising", "falling", "rising", "falling", "rising", "falling", "rising", "falling"]);
    expect(new Set(edges.map((e) => e.clock)).size).toBe(4);
  });
});
