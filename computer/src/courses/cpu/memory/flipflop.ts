import { GATES } from "../gates/logic";
import { LATCH_START, latchTick, type LatchWires } from "./logic";

/** One gate delay: every gate computes its output from the wires as they were one step ago. */
export type Step<W, I> = (w: W, inputs: I) => W;

export type DLatchInputs = { d: boolean; e: boolean };

/** A gated D latch: S = D AND E and R = (NOT D) AND E drive the SR latch from logic.ts. */
export type DLatchWires = { notD: boolean; s: boolean; r: boolean; latch: LatchWires };

export const D_LATCH_START: DLatchWires = { notD: true, s: false, r: false, latch: LATCH_START };

export const dLatchStep: Step<DLatchWires, DLatchInputs> = (w, { d, e }) => ({
  notD: GATES.NOT.fn(d, false),
  s: GATES.AND.fn(d, e),
  r: GATES.AND.fn(w.notD, e),
  latch: latchTick(w.latch, { set: w.s, reset: w.r }),
});

export type FlipFlopInputs = { d: boolean; clk: boolean };

/** Two D latches in a row. The second latch's E is CLK, and the first latch's E is NOT CLK. */
export type FlipFlopWires = { notClk: boolean; first: DLatchWires; second: DLatchWires };

export const flipFlopStep: Step<FlipFlopWires, FlipFlopInputs> = (w, { d, clk }) => ({
  notClk: GATES.NOT.fn(clk, false),
  first: dLatchStep(w.first, { d, e: w.notClk }),
  second: dLatchStep(w.second, { d: w.first.latch.q, e: clk }),
});

function same(a: unknown, b: unknown): boolean {
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return a === b;
  return Object.keys(a).every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

export const FLIP_FLOP_IDLE: FlipFlopInputs = { d: false, clk: false };

export function isStable<W, I>(step: Step<W, I>, w: W, inputs: I): boolean {
  return same(step(w, inputs), w);
}

/** Runs gate delays until no wire changes, and reports how many it took. */
export function settle<W, I>(step: Step<W, I>, w: W, inputs: I, max = 50): { wires: W; delays: number } {
  for (let delays = 0; delays <= max; delays++) {
    if (isStable(step, w, inputs)) return { wires: w, delays };
    w = step(w, inputs);
  }
  throw new Error("the circuit did not settle");
}

/** Both latches hold 0, D = 0, and CLK = 0. */
export const FLIP_FLOP_START: FlipFlopWires = settle(
  flipFlopStep,
  { notClk: true, first: D_LATCH_START, second: D_LATCH_START },
  FLIP_FLOP_IDLE,
).wires;

type Switches = Record<string, boolean>;

/** A circuit the student drives: its wires and the input values it is running on now. */
export type Bench<W, I extends Switches> = { wires: W; inputs: I };

/**
 * One gate delay of a circuit whose switches the student flips at any moment. The bench passes on one switch change at
 * a time, and only once the wires have settled. Without that, a pulse one step long can keep circling an SR latch's
 * two-gate loop in this unit-delay model, which real gates filter out.
 */
export function benchStep<W, I extends Switches>(step: Step<W, I>, bench: Bench<W, I>, want: I): Bench<W, I> {
  let inputs = bench.inputs;
  if (isStable(step, bench.wires, inputs)) {
    const key = Object.keys(want).find((k) => want[k] !== inputs[k]);
    if (key !== undefined) inputs = { ...inputs, [key]: want[key] } as I;
  }
  return { wires: step(bench.wires, inputs), inputs };
}

export function isIdle<W, I extends Switches>(step: Step<W, I>, bench: Bench<W, I>, want: I): boolean {
  return same(bench.inputs, want) && isStable(step, bench.wires, bench.inputs);
}

export const COUNTER_MOD = 256;

/** How many times a latch register's value runs through the +1 adder while the clock is held high. */
export function latchAdds(heldMs: number, adderMs: number): number {
  return 1 + Math.floor(Math.max(0, heldMs) / adderMs);
}

/**
 * A counter wired register, then +1, then back into the register, with a latch as the register. While the clock is
 * high, the latch is open, so every new sum flows straight back into the adder.
 */
export function latchCounter(start: number, heldMs: number, adderMs: number): number {
  return (start + latchAdds(heldMs, adderMs)) % COUNTER_MOD;
}

/** The same counter with a flip-flop: it takes one snapshot at the rising edge, so one press adds 1. */
export function flipFlopCounter(start: number): number {
  return (start + 1) % COUNTER_MOD;
}

/** A 2-input selector: outputs `ifOne` when `sel` is 1, else `ifZero`. */
function mux(sel: boolean, ifOne: boolean, ifZero: boolean): boolean {
  return GATES.OR.fn(GATES.AND.fn(sel, ifOne), GATES.AND.fn(GATES.NOT.fn(sel, false), ifZero));
}

/** What a register holds after one rising edge. Each flip-flop takes D = WRITE ? input : Q. */
export function registerEdge(q: readonly boolean[], inputs: readonly boolean[], write: boolean): boolean[] {
  return q.map((bit, i) => mux(write, inputs[i]!, bit));
}
