import { describe, expect, it } from "vitest";
import {
  D_LATCH_START,
  FLIP_FLOP_IDLE,
  FLIP_FLOP_START,
  benchStep,
  dLatchStep,
  flipFlopCounter,
  flipFlopStep,
  isIdle,
  latchCounter,
  registerEdge,
  settle,
  type Bench,
  type DLatchInputs,
  type DLatchWires,
  type FlipFlopInputs,
  type FlipFlopWires,
} from "./flipflop";

/** Applies each input change in turn, letting the gates settle in between, and records Q after each one. */
function dLatchRun(changes: Partial<DLatchInputs>[]): boolean[] {
  let w: DLatchWires = D_LATCH_START;
  let inputs: DLatchInputs = { d: false, e: false };
  return changes.map((c) => {
    inputs = { ...inputs, ...c };
    w = settle(dLatchStep, w, inputs).wires;
    return w.latch.q;
  });
}

type FlipFlopEvent = { inputs: FlipFlopInputs; q: boolean };

function flipFlopRun(changes: Partial<FlipFlopInputs>[]): FlipFlopEvent[] {
  let w: FlipFlopWires = FLIP_FLOP_START;
  let inputs = FLIP_FLOP_IDLE;
  return changes.map((c) => {
    inputs = { ...inputs, ...c };
    w = settle(flipFlopStep, w, inputs).wires;
    return { inputs, q: w.second.latch.q };
  });
}

describe("D latch", () => {
  it("follows D while E is 1", () => {
    expect(dLatchRun([{ e: true }, { d: true }, { d: false }, { d: true }])).toEqual([false, true, false, true]);
  });

  it("holds its bit while E is 0, whatever D does", () => {
    const q = dLatchRun([{ e: true }, { d: true }, { e: false }, { d: false }, { d: true }, { d: false }]);
    expect(q).toEqual([false, true, true, true, true, true]);
  });

  it("stops a change of D at the AND gates while E is 0, so it settles sooner", () => {
    const open = settle(dLatchStep, settle(dLatchStep, D_LATCH_START, { d: false, e: true }).wires, { d: true, e: true });
    const closed = settle(dLatchStep, D_LATCH_START, { d: true, e: false });
    expect(closed.delays).toBe(1);
    expect(open.delays).toBeGreaterThan(2);
  });
});

describe("flip-flop", () => {
  const changes: Partial<FlipFlopInputs>[] = [
    { d: true },
    { clk: true },
    { d: false },
    { d: true },
    { d: false },
    { clk: false },
    { d: true },
    { d: false },
    { clk: true },
    { d: true },
    { clk: false },
    { clk: true },
    { clk: false },
    { d: false },
    { clk: true },
  ];
  const events = flipFlopRun(changes);

  it("changes Q only at a rising edge of the clock", () => {
    events.forEach((e, i) => {
      const before = events[i - 1] ?? { inputs: FLIP_FLOP_IDLE, q: false };
      const rising = !before.inputs.clk && e.inputs.clk;
      if (!rising) expect(e.q).toBe(before.q);
    });
  });

  it("takes the value D had at that rising edge", () => {
    const rises = events.filter((e, i) => e.inputs.clk && !(events[i - 1]?.inputs.clk ?? false));
    expect(rises.map((e) => e.q)).toEqual(rises.map((e) => e.inputs.d));
    expect(rises.map((e) => e.q)).toEqual([true, false, true, false]);
  });

  it("ignores D while CLK is high and while CLK is low", () => {
    const high = flipFlopRun([{ d: true }, { clk: true }, { d: false }, { d: true }, { d: false }, { d: true }]);
    expect(high.slice(1).map((e) => e.q)).toEqual([true, true, true, true, true]);
    const low = flipFlopRun([{ d: true }, { clk: true }, { clk: false }, { d: false }, { d: true }, { d: false }]);
    expect(low.slice(1).map((e) => e.q)).toEqual([true, true, true, true, true]);
  });

  it("does not change Q when the clock falls", () => {
    const q = flipFlopRun([{ d: true }, { clk: true }, { d: false }, { clk: false }]).map((e) => e.q);
    expect(q).toEqual([false, true, true, true]);
  });
});

describe("bench", () => {
  it("a one-step pulse fed straight into a latch keeps circling its loop", () => {
    const waiting = settle(dLatchStep, D_LATCH_START, { d: true, e: false }).wires;
    const pulsed = dLatchStep(waiting, { d: true, e: true });
    expect(() => settle(dLatchStep, pulsed, { d: true, e: false })).toThrow();
  });

  it("calms down after the student flips switches faster than the gates can follow", () => {
    let bench: Bench<DLatchWires, DLatchInputs> = { wires: D_LATCH_START, inputs: { d: true, e: false } };
    for (let i = 0; i < 12; i++) bench = benchStep(dLatchStep, bench, { d: true, e: i % 2 === 0 });
    const want = { d: true, e: false };
    let steps = 0;
    while (!isIdle(dLatchStep, bench, want) && steps < 40) {
      bench = benchStep(dLatchStep, bench, want);
      steps++;
    }
    expect(isIdle(dLatchStep, bench, want)).toBe(true);
  });

  it("lets D settle before the clock rises, so the flip-flop captures the new D", () => {
    let bench: Bench<FlipFlopWires, FlipFlopInputs> = { wires: FLIP_FLOP_START, inputs: FLIP_FLOP_IDLE };
    const want = { d: true, clk: true };
    for (let i = 0; i < 40 && !isIdle(flipFlopStep, bench, want); i++) bench = benchStep(flipFlopStep, bench, want);
    expect(bench.inputs).toEqual(want);
    expect(bench.wires.second.latch.q).toBe(true);
  });
});

describe("counter", () => {
  it("runs away with a latch while the clock is held high", () => {
    expect(latchCounter(0, 0, 250)).toBe(1);
    expect(latchCounter(0, 2000, 250)).toBe(9);
    expect(latchCounter(10, 2000, 250)).toBeGreaterThan(latchCounter(10, 1000, 250));
  });

  it("adds exactly 1 per press with a flip-flop", () => {
    expect(flipFlopCounter(41)).toBe(42);
    let n = 0;
    for (let press = 0; press < 5; press++) n = flipFlopCounter(n);
    expect(n).toBe(5);
  });

  it("wraps around at 256, like any 8-bit register", () => {
    expect(flipFlopCounter(255)).toBe(0);
    expect(latchCounter(250, 2000, 250)).toBe(3);
  });
});

describe("register", () => {
  const q = [false, false, true, false, true, false, true, false];
  const inputs = [true, true, false, false, true, true, false, true];

  it("keeps every bit when WRITE is 0", () => {
    expect(registerEdge(q, inputs, false)).toEqual(q);
  });

  it("loads all 8 input bits at once when WRITE is 1", () => {
    expect(registerEdge(q, inputs, true)).toEqual(inputs);
  });
});
