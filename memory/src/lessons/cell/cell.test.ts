import { describe, expect, it } from "vitest";
import { BIT_LINE_SIZE, HALF, READ_PHASES, isSettled, readBit, readStep, runRead, startRead, writeTick, type WriteInputs } from "./cell";

function settle(charge: number, inputs: WriteInputs): { charge: number; ticks: number } {
  for (let ticks = 0; ticks < 100; ticks++) {
    if (isSettled(charge, inputs)) return { charge, ticks };
    charge = writeTick(charge, inputs);
  }
  throw new Error("cell never settled");
}

describe("writing a bit", () => {
  it("fills an empty cell to full when the word line is on and the bit line is 1", () => {
    const { charge, ticks } = settle(0, { wordLine: true, bitLine: 1 });
    expect(charge).toBe(1);
    expect(ticks).toBeGreaterThan(3);
  });

  it("drains a full cell when the word line is on and the bit line is 0", () => {
    expect(settle(1, { wordLine: true, bitLine: 0 }).charge).toBe(0);
  });

  it("keeps the charge it has while the word line is off, whatever the bit line says", () => {
    for (const charge of [0, 0.4, 1]) {
      expect(writeTick(charge, { wordLine: false, bitLine: 1 })).toBe(charge);
      expect(writeTick(charge, { wordLine: false, bitLine: 0 })).toBe(charge);
    }
  });

  it("fills a little more each tick, so the student can watch it happen", () => {
    const first = writeTick(0, { wordLine: true, bitLine: 1 });
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(0.5);
  });
});

describe("reading a bit", () => {
  const at = (states: ReturnType<typeof runRead>, phase: (typeof READ_PHASES)[number]) => states.find((s) => s.phase === phase)!;

  it("goes through every phase in order", () => {
    expect(runRead(1).map((s) => s.phase)).toEqual(READ_PHASES);
  });

  it("charges the bit line to half before opening the cell", () => {
    const pre = at(runRead(1), "precharge");
    expect(pre.bitLine).toBe(HALF);
    expect(pre.wordLine).toBe(false);
  });

  it("nudges the bit line only a little above half for a 1, and below half for a 0", () => {
    const one = at(runRead(1), "share").bitLine;
    const zero = at(runRead(0), "share").bitLine;
    expect(one).toBeGreaterThan(HALF);
    expect(one).toBeLessThan(0.6);
    expect(zero).toBeLessThan(HALF);
    expect(zero).toBeGreaterThan(0.4);
  });

  it("keeps the total charge the same when the cell and bit line share it", () => {
    const pre = at(runRead(1), "precharge");
    const shared = at(runRead(1), "share");
    const total = (s: typeof pre) => s.cell + s.bitLine * BIT_LINE_SIZE;
    expect(total(shared)).toBeCloseTo(total(pre));
  });

  it("drains the cell during the read, so the bit is lost until it is written back", () => {
    const shared = at(runRead(1), "share");
    expect(shared.cell).toBeLessThan(0.6);
    expect(at(runRead(1), "sense").cell).toBe(shared.cell);
  });

  it("senses the stored bit and writes it back at full strength", () => {
    for (const bit of [0, 1] as const) {
      const end = runRead(bit).at(-1)!;
      expect(end.sensed).toBe(bit);
      expect(end.cell).toBe(bit);
      expect(end.wordLine).toBe(false);
    }
  });

  it("turns a 1 that has leaked halfway back into a full 1", () => {
    const end = runRead(0.7).at(-1)!;
    expect(end.sensed).toBe(1);
    expect(end.cell).toBe(1);
  });

  it("stays on the last phase when stepped again", () => {
    const end = runRead(1).at(-1)!;
    expect(readStep(end)).toEqual(end);
    expect(startRead(1).phase).toBe("hold");
  });

  it("reads a charge of half or more as 1", () => {
    expect(readBit(0.5)).toBe(1);
    expect(readBit(0.49)).toBe(0);
  });
});
