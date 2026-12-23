import { describe, expect, it } from "vitest";
import { check } from "./check";
import type { Circuit, Part, PartKind, Wire } from "./circuit";
import { LEVELS, blank, solved, steps, terminals, type Level, type LevelId } from "./levels";

const level = (id: LevelId): Level => LEVELS.find((l) => l.id === id)!;

/** Builds a circuit on a level's board from parts given as [id, kind] and wires given as "part.pin" pairs. */
function build(id: LevelId, parts: readonly [string, PartKind][], wires: readonly [string, string][]): Circuit {
  const ref = (s: string) => {
    const [part, pin = "pin"] = s.split(".");
    return { part: part!, pin };
  };
  const placed: Part[] = parts.map(([pid, kind], i) => ({ id: pid, kind, x: 100 + i * 10, y: 100 }));
  return {
    parts: [...terminals(level(id)), ...placed],
    wires: wires.map(([a, b]): Wire => ({ a: ref(a), b: ref(b) })),
  };
}

describe("the levels", () => {
  it("come in the order the course teaches them", () => {
    expect(LEVELS.map((l) => l.id)).toEqual(["not", "nand", "half-adder", "latch", "d-latch", "flip-flop", "register"]);
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))("%s: the reference solution passes", (_, l) => {
    expect(check(solved(l), l)).toEqual({ ok: true });
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))("%s: every row sets every input and checks only real outputs", (_, l) => {
    const ins = l.inputs.map((t) => t.id).sort();
    const outs = new Set(l.outputs.map((t) => t.id));
    for (const r of steps(l.spec)) {
      expect(Object.keys(r.inputs).sort()).toEqual(ins);
      for (const o of Object.keys(r.expect)) expect(outs.has(o)).toBe(true);
    }
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))("%s: the reference solution uses only parts from the palette", (_, l) => {
    for (const p of l.solution.parts) expect(l.palette).toContain(p.kind);
  });

  it("unlock each part before a later palette offers it", () => {
    const basic: PartKind[] = ["pmos", "nmos", "AND", "OR", "XOR"];
    const have = new Set<PartKind>(basic);
    for (const l of LEVELS) {
      for (const k of l.palette) expect(have.has(k)).toBe(true);
      if (l.unlocks) have.add(l.unlocks);
    }
  });

  it("a blank board fails the first row because the output is not wired", () => {
    expect(check(blank(level("not")), level("not"))).toMatchObject({ ok: false, row: 0, problem: "unconnected" });
  });
});

describe("common mistakes fail on the row a student would expect", () => {
  it("NOT with the pMOS and nMOS swapped outputs 0 when A is 0", () => {
    const c = build(
      "not",
      [
        ["n", "nmos"],
        ["p", "pmos"],
      ],
      [
        ["POWER", "n.d"],
        ["n.s", "OUT"],
        ["OUT", "p.s"],
        ["p.d", "GROUND"],
        ["A", "n.g"],
        ["A", "p.g"],
      ],
    );
    expect(check(c, level("not"))).toEqual({ ok: false, row: 0, expected: { OUT: 1 }, got: { OUT: 0 } });
  });

  it("NAND with series and parallel swapped outputs 0 for A = 0, B = 1", () => {
    const c = build(
      "nand",
      [
        ["p1", "pmos"],
        ["p2", "pmos"],
        ["n1", "nmos"],
        ["n2", "nmos"],
      ],
      [
        ["POWER", "p1.s"],
        ["p1.d", "p2.s"],
        ["p2.d", "OUT"],
        ["OUT", "n1.d"],
        ["OUT", "n2.d"],
        ["n1.s", "GROUND"],
        ["n2.s", "GROUND"],
        ["A", "p1.g"],
        ["B", "p2.g"],
        ["A", "n1.g"],
        ["B", "n2.g"],
      ],
    );
    expect(check(c, level("nand"))).toEqual({ ok: false, row: 1, expected: { OUT: 1 }, got: { OUT: 0 } });
  });

  it("a half adder with OR for the sum gets SUM wrong only for 1 + 1", () => {
    const c = build(
      "half-adder",
      [
        ["or", "OR"],
        ["and", "AND"],
      ],
      [
        ["A", "or.a"],
        ["B", "or.b"],
        ["A", "and.a"],
        ["B", "and.b"],
        ["or.out", "SUM"],
        ["and.out", "CARRY"],
      ],
    );
    expect(check(c, level("half-adder"))).toEqual({ ok: false, row: 3, expected: { SUM: 0, CARRY: 1 }, got: { SUM: 1, CARRY: 1 } });
  });

  it("a latch with no feedback forgets the 1 as soon as S goes back to 0", () => {
    const c = build(
      "latch",
      [
        ["or", "OR"],
        ["not", "NOT"],
        ["and", "AND"],
      ],
      [
        ["S", "or.a"],
        ["S", "or.b"],
        ["R", "not.a"],
        ["or.out", "and.a"],
        ["not.out", "and.b"],
        ["and.out", "Q"],
      ],
    );
    expect(check(c, level("latch"))).toEqual({ ok: false, row: 3, expected: { Q: 1 }, got: { Q: 0 } });
  });

  it("a latch with an OR input left unwired has no clear Q once S and R are both 0", () => {
    const c = build(
      "latch",
      [
        ["or", "OR"],
        ["not", "NOT"],
        ["and", "AND"],
      ],
      [
        ["S", "or.b"],
        ["R", "not.a"],
        ["or.out", "and.a"],
        ["not.out", "and.b"],
        ["and.out", "Q"],
      ],
    );
    expect(check(c, level("latch"))).toMatchObject({ ok: false, row: 1, problem: "floating" });
  });

  it("a D latch with S and R swapped stores the opposite of D", () => {
    const c = build(
      "d-latch",
      [
        ["s", "AND"],
        ["not", "NOT"],
        ["r", "AND"],
        ["latch", "LATCH"],
      ],
      [
        ["D", "s.a"],
        ["E", "s.b"],
        ["D", "not.a"],
        ["E", "r.a"],
        ["not.out", "r.b"],
        ["s.out", "latch.R"],
        ["r.out", "latch.S"],
        ["latch.Q", "Q"],
      ],
    );
    expect(check(c, level("d-latch"))).toEqual({ ok: false, row: 0, expected: { Q: 0 }, got: { Q: 1 } });
  });

  it("a flip-flop with CLK on both latches lets D through while CLK is 1", () => {
    const c = build(
      "flip-flop",
      [
        ["first", "DLATCH"],
        ["second", "DLATCH"],
      ],
      [
        ["D", "first.D"],
        ["CLK", "first.E"],
        ["CLK", "second.E"],
        ["first.Q", "second.D"],
        ["second.Q", "Q"],
      ],
    );
    expect(check(c, level("flip-flop"))).toEqual({ ok: false, row: 1, expected: { Q: 0 }, got: { Q: 1 } });
  });

  it("a flip-flop with CLK and NOT CLK swapped stores D when the clock falls", () => {
    const c = build(
      "flip-flop",
      [
        ["not", "NOT"],
        ["first", "DLATCH"],
        ["second", "DLATCH"],
      ],
      [
        ["D", "first.D"],
        ["CLK", "first.E"],
        ["CLK", "not.a"],
        ["not.out", "second.E"],
        ["first.Q", "second.D"],
        ["second.Q", "Q"],
      ],
    );
    expect(check(c, level("flip-flop"))).toEqual({ ok: false, row: 2, expected: { Q: 0 }, got: { Q: 1 } });
  });

  it("a register of D latches lets new bits in while CLK is 1", () => {
    const bits = [3, 2, 1, 0];
    const c = build(
      "register",
      bits.map((b) => [`l${b}`, "DLATCH"]),
      bits.flatMap((b): [string, string][] => [
        [`D${b}`, `l${b}.D`],
        ["CLK", `l${b}.E`],
        [`l${b}.Q`, `Q${b}`],
      ]),
    );
    expect(check(c, level("register"))).toEqual({
      ok: false,
      row: 5,
      expected: { Q3: 0, Q2: 1, Q1: 1, Q0: 0 },
      got: { Q3: 1, Q2: 1, Q1: 1, Q0: 1 },
    });
  });

  it("a register with one flip-flop off the shared clock never stores that bit", () => {
    const bits = [3, 2, 1, 0];
    const c = build(
      "register",
      bits.map((b) => [`f${b}`, "FLIPFLOP"]),
      bits.flatMap((b): [string, string][] => [
        [`D${b}`, `f${b}.D`],
        ...(b === 1 ? [] : [["CLK", `f${b}.CLK`] as [string, string]]),
        [`f${b}.Q`, `Q${b}`],
      ]),
    );
    expect(check(c, level("register"))).toMatchObject({ ok: false, row: 1, problem: "floating" });
  });
});

describe("broken circuits are reported, not hung", () => {
  it("a transistor path from the power line to ground is a short", () => {
    const c = build(
      "not",
      [["n", "nmos"]],
      [
        ["POWER", "n.d"],
        ["n.s", "GROUND"],
        ["A", "n.g"],
        ["POWER", "OUT"],
      ],
    );
    expect(check(c, level("not"))).toMatchObject({ ok: false, row: 1, problem: "short", got: { OUT: "short" } });
  });

  it("an output that nothing drives is floating", () => {
    const c = build(
      "not",
      [["p", "pmos"]],
      [
        ["POWER", "p.s"],
        ["p.d", "OUT"],
        ["A", "p.g"],
      ],
    );
    expect(check(c, level("not"))).toEqual({ ok: false, row: 1, expected: { OUT: 0 }, got: { OUT: "floating" }, problem: "floating" });
  });

  it("two gate outputs that disagree make a short", () => {
    const c = build(
      "half-adder",
      [
        ["x", "XOR"],
        ["a", "AND"],
      ],
      [
        ["A", "x.a"],
        ["B", "x.b"],
        ["A", "a.a"],
        ["B", "a.b"],
        ["x.out", "SUM"],
        ["a.out", "SUM"],
        ["a.out", "CARRY"],
      ],
    );
    expect(check(c, level("half-adder"))).toMatchObject({ ok: false, row: 1, problem: "short" });
  });

  it("a NOT gate fed its own output oscillates", () => {
    const c = build(
      "latch",
      [["not", "NOT"]],
      [
        ["not.out", "not.a"],
        ["not.out", "Q"],
      ],
    );
    const t = performance.now();
    expect(check(c, level("latch"))).toMatchObject({ ok: false, row: 0, problem: "oscillates" });
    expect(performance.now() - t).toBeLessThan(500);
  });

  it("a ring of three NOT gates oscillates", () => {
    const c = build(
      "latch",
      [
        ["n1", "NOT"],
        ["n2", "NOT"],
        ["n3", "NOT"],
      ],
      [
        ["n1.out", "n2.a"],
        ["n2.out", "n3.a"],
        ["n3.out", "n1.a"],
        ["n3.out", "Q"],
      ],
    );
    expect(check(c, level("latch"))).toMatchObject({ ok: false, problem: "oscillates" });
  });
});
