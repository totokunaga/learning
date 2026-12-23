import { pinKey, type Bit, type Circuit } from "./circuit";
import { steps, type Level } from "./levels";
import { apply, compile, initialCells, probe, settle, zeroInputs, type Compiled, type Settled, type Signal } from "./simulate";

export type Problem = "short" | "floating" | "unconnected" | "oscillates";

export type CheckResult =
  | { ok: true }
  | {
      ok: false;
      /** Index of the first row or step that went wrong. */
      row: number;
      expected: Readonly<Record<string, Bit>>;
      got: Readonly<Record<string, Signal>>;
      problem?: Problem;
    };

const terminalPin = (id: string) => pinKey({ part: id, pin: "pin" });

function problemOf(c: Compiled, state: Settled, short: boolean, wrong: string | undefined, got: Signal | undefined): Problem | undefined {
  if (!state.stable) return "oscillates";
  if (short) return "short";
  if (wrong === undefined) return undefined;
  if (!c.wired.has(terminalPin(wrong))) return "unconnected";
  return got === 0 || got === 1 ? undefined : "floating";
}

/**
 * Runs the level's spec on the circuit and reports the first row whose outputs are wrong. It tests behavior only, so any
 * circuit that acts right passes, wherever its parts sit. A short anywhere fails the row, even if the outputs look right.
 */
export function check(circuit: Circuit, level: Level): CheckResult {
  const c = compile(circuit);
  const zero = zeroInputs(c);
  const fresh = (): Settled => settle(c, zero, initialCells(c));
  let state = fresh();
  let inputs = zero;

  for (const [row, step] of steps(level.spec).entries()) {
    if (level.spec.kind === "truth") [state, inputs] = [fresh(), zero];
    const next = apply(c, state.cells, inputs, step.inputs);
    state = { cells: next.cells, stable: state.stable && next.stable };
    inputs = { ...inputs, ...step.inputs };

    const read = probe(c, inputs, state.cells);
    const got = Object.fromEntries(level.outputs.map((o) => [o.id, read.at(terminalPin(o.id))]));
    const wrong = Object.keys(step.expect).find((o) => got[o] !== step.expect[o]);
    const problem = problemOf(c, state, read.short, wrong, wrong === undefined ? undefined : got[wrong]);
    if (problem || wrong !== undefined) return { ok: false, row, expected: step.expect, got, ...(problem && { problem }) };
  }
  return { ok: true };
}
