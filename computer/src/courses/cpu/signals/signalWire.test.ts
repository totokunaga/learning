import { describe, expect, it } from "vitest";
import { CELLS, PULSE_TICKS, START, input, received, settled, step, type Wire } from "./signalWire";

function run(w: Wire, ticks: number): Wire[] {
  const seen = [w];
  for (let i = 0; i < ticks; i++) seen.push(step(seen.at(-1)!));
  return seen;
}

describe("a wire carrying a signal", () => {
  it("starts quiet and settled", () => {
    expect(input(START)).toBe(false);
    expect(received(START)).toBe(false);
    expect(settled(START)).toBe(true);
  });

  it("delivers a quick pulse after one tick per cell, for as long as it was sent, and then goes quiet", () => {
    const ticks = run({ ...START, pulse: PULSE_TICKS }, CELLS + PULSE_TICKS + 2);
    const arrivals = ticks.flatMap((w, t) => (received(w) ? [t] : []));
    expect(arrivals).toEqual(Array.from({ length: PULSE_TICKS }, (_, k) => CELLS + k));
    expect(settled(ticks[CELLS + PULSE_TICKS]!)).toBe(true);
    expect(settled(ticks[CELLS + PULSE_TICKS - 1]!)).toBe(false);
  });

  it("carries the pulse as one block of high cells moving toward the receiver", () => {
    const w = run({ ...START, pulse: PULSE_TICKS }, 10).at(-1)!;
    const high = w.cells.flatMap((on, i) => (on ? [i] : []));
    expect(high).toEqual([4, 5, 6, 7, 8, 9]);
  });

  it("settles at the new level once a switch flip has crossed the whole wire", () => {
    const ticks = run({ ...START, level: true }, CELLS);
    expect(received(ticks[CELLS - 1]!)).toBe(false);
    expect(received(ticks[CELLS]!)).toBe(true);
    expect(settled(ticks[CELLS - 1]!)).toBe(false);
    expect(settled(ticks[CELLS]!)).toBe(true);
    const back = run({ ...ticks[CELLS]!, level: false }, CELLS);
    expect(settled(back.at(-1)!)).toBe(true);
    expect(received(back.at(-1)!)).toBe(false);
  });
});
