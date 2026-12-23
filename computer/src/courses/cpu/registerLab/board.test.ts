import { describe, expect, it } from "vitest";
import { edit, startBoard, type Board, type BoardAction } from "./board";
import { BOARD, KINDS, partBox, pinKey } from "./circuit";
import { LEVELS, blank, solved } from "./levels";
import { compile, probe } from "./simulate";

const level = (id: string) => LEVELS.find((l) => l.id === id)!;
const run = (board: Board, ...actions: BoardAction[]) => actions.reduce(edit, board);
const read = (b: Board, key: string) => probe(compile(b.circuit), b.inputs, b.cells).at(key);

describe("the board", () => {
  it("places a palette part in a free spot and selects it", () => {
    const b = run(startBoard(blank(level("latch"))), { type: "place", kind: "AND" }, { type: "place", kind: "AND" });
    const [first, second] = b.circuit.parts.filter((p) => p.kind === "AND");
    expect(b.selected).toEqual({ kind: "part", id: second!.id });
    const [p, q] = [partBox(first!), partBox(second!)];
    expect(p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y).toBe(true);
  });

  it("keeps a dropped or moved part on the board, snapped to the grid", () => {
    const b = run(startBoard(blank(level("latch"))), { type: "place", kind: "OR", at: { x: 900, y: -40 } });
    const or = b.circuit.parts.find((p) => p.kind === "OR")!;
    expect(or).toMatchObject({ x: BOARD.w - KINDS.OR.w, y: 0 });
    const moved = run(b, { type: "move", id: or.id, to: { x: 101, y: 52 } });
    expect(moved.circuit.parts.find((p) => p.id === or.id)).toMatchObject({ x: 100, y: 50 });
  });

  it("wires two pins tapped one after the other, and ignores a second copy of the same wire", () => {
    const start = run(startBoard(blank(level("latch"))), { type: "place", kind: "NOT" });
    const a = { part: "R", pin: "pin" };
    const b = { part: "p1", pin: "a" };
    const once = run(start, { type: "tap", pin: a }, { type: "tap", pin: b });
    expect(once.circuit.wires).toEqual([{ a, b }]);
    expect(once.armed).toBeNull();
    const twice = run(once, { type: "connect", a: b, b: a });
    expect(twice.circuit.wires).toHaveLength(1);
    expect(run(start, { type: "tap", pin: a }, { type: "tap", pin: a }).armed).toBeNull();
  });

  it("removes a part together with its wires, but never a level's terminals", () => {
    const b = startBoard(solved(level("latch")));
    const gone = run(b, { type: "select", selection: { kind: "part", id: "p3" } }, { type: "remove" });
    expect(gone.circuit.parts.map((p) => p.id)).not.toContain("p3");
    expect(gone.circuit.wires.some((w) => w.a.part === "p3" || w.b.part === "p3")).toBe(false);
    const kept = run(b, { type: "select", selection: { kind: "part", id: "Q" } }, { type: "remove" }, { type: "move", id: "Q", to: { x: 0, y: 0 } });
    expect(kept.circuit).toEqual(b.circuit);
  });

  it("runs the circuit live as the student flips the switches", () => {
    const q = pinKey({ part: "Q", pin: "pin" });
    const b = startBoard(solved(level("latch")));
    expect(read(b, q)).toBe(0);
    const set = run(b, { type: "toggle", input: "S" });
    expect(read(set, q)).toBe(1);
    const held = run(set, { type: "toggle", input: "S" });
    expect(read(held, q)).toBe(1);
    const reset = run(held, { type: "toggle", input: "R" });
    expect(read(reset, q)).toBe(0);
  });

  it("keeps a latch's bit while the student adds parts and wires elsewhere", () => {
    const q = pinKey({ part: "Q", pin: "pin" });
    const held = run(startBoard(solved(level("latch"))), { type: "toggle", input: "S" }, { type: "toggle", input: "S" });
    const after = run(held, { type: "place", kind: "NAND" }, { type: "connect", a: { part: "S", pin: "pin" }, b: { part: "p4", pin: "a" } });
    expect(read(after, q)).toBe(1);
  });

  it("flags a circuit that never settles", () => {
    const b = run(
      startBoard(blank(level("latch"))),
      { type: "place", kind: "NOT" },
      { type: "connect", a: { part: "p1", pin: "out" }, b: { part: "p1", pin: "a" } },
    );
    expect(b.stable).toBe(false);
  });
});
