import { describe, expect, it } from "vitest";
import { CALL_TRACE, factTrace, readVar, replay, type Snapshot } from "./machine";

const after = (snaps: readonly Snapshot[], i: number) => snaps[i]!.m;

describe("call and return", () => {
  const snaps = replay(CALL_TRACE, 12);

  it("pushes a frame for each call and moves the stack pointer down", () => {
    expect(after(snaps, 1).frames.map((f) => f.fn)).toEqual(["main"]);
    expect(after(snaps, 3).frames.map((f) => f.fn)).toEqual(["main", "sum", "square"]);
    expect(after(snaps, 3).sp).toBeGreaterThan(after(snaps, 2).sp);
  });

  it("stores the return address first in each frame", () => {
    const m = after(snaps, 3);
    const square = m.frames.at(-1)!;
    expect(m.words[square.base]).toMatchObject({ kind: "ret", to: { fn: "sum", line: 5 } });
  });

  it("pops square's frame on return and gives sum the value 9", () => {
    const m = after(snaps, 4);
    expect(m.frames.map((f) => f.fn)).toEqual(["main", "sum"]);
    expect(readVar(m, "sum", "a2")).toBe(9);
    expect(m.sp).toBe(after(snaps, 2).sp);
  });

  it("leaves the popped bytes in memory until the next call writes over them", () => {
    const popped = after(snaps, 4);
    expect(popped.words).toContainEqual(expect.objectContaining({ name: "x", value: 3 }));
    const second = snaps[5]!;
    expect(second.event).toMatchObject({ kind: "call", overwrote: 2 });
    expect(second.m.frames.at(-1)!.base).toBe(after(snaps, 3).frames.at(-1)!.base);
    expect(second.m.words).not.toContainEqual(expect.objectContaining({ name: "x", value: 3 }));
  });

  it("ends with r = 25 and an empty stack", () => {
    expect(readVar(after(snaps, 7), "main", "r")).toBe(25);
    const end = snaps.at(-1)!;
    expect(end.m.frames).toEqual([]);
    expect(end.m.sp).toBe(0);
    expect(end.event).toMatchObject({ kind: "return", value: 25, to: null });
  });
});

describe("recursion", () => {
  const CAPACITY = 16;
  const run = (n: number, baseCase = true) => replay(factTrace(n, baseCase), CAPACITY);
  const deepest = (snaps: readonly Snapshot[]) => Math.max(...snaps.map((s) => s.m.frames.length));

  it("computes fact(5) = 120 with one frame per call", () => {
    const snaps = run(5);
    const beforeMainReturns = snaps.at(-2)!.m;
    expect(readVar(beforeMainReturns, "main", "r")).toBe(120);
    expect(deepest(snaps)).toBe(6);
    expect(snaps.at(-1)!.m.frames).toEqual([]);
  });

  it("returns each value to the call that made it", () => {
    const values = run(4).flatMap((s) => (s.event?.kind === "return" && s.event.from.fn === "fact" ? [[s.event.from.args[0], s.event.value]] : []));
    expect(values).toEqual([
      [1, 1],
      [2, 2],
      [3, 6],
      [4, 24],
    ]);
  });

  it("fits fact(7) exactly and overflows on fact(8)", () => {
    expect(run(7).some((s) => s.event?.kind === "overflow")).toBe(false);
    const snaps = run(8);
    expect(snaps.at(-1)!.event).toMatchObject({ kind: "overflow", fn: "fact", args: [1] });
    expect(snaps.at(-1)!.m.sp).toBe(CAPACITY);
  });

  it("never returns without a base case, even for n = 1", () => {
    const snaps = run(1, false);
    expect(snaps.some((s) => s.event?.kind === "return")).toBe(false);
    expect(snaps.at(-1)!.event).toMatchObject({ kind: "overflow" });
  });
});
