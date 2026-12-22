import { describe, expect, it } from "vitest";
import { GATES, GATE_KINDS, rowIndex, truthTable, type GateKind } from "./logic";

const expected: Record<GateKind, number[]> = {
  NOT: [1, 0],
  AND: [0, 0, 0, 1],
  OR: [0, 1, 1, 1],
  NAND: [1, 1, 1, 0],
  XOR: [0, 1, 1, 0],
};

describe("truth tables", () => {
  it.each(GATE_KINDS)("%s matches its textbook table", (kind) => {
    expect(truthTable(kind).map((r) => (r.out ? 1 : 0))).toEqual(expected[kind]);
  });

  it("lists two-input rows in counting order", () => {
    expect(truthTable("AND").map((r) => r.inputs)).toEqual([
      [false, false],
      [false, true],
      [true, false],
      [true, true],
    ]);
  });

  it("finds the row a set of inputs lands on", () => {
    for (const kind of GATE_KINDS) {
      truthTable(kind).forEach((row, i) => expect(rowIndex(row.inputs)).toBe(i));
    }
  });
});

describe("NAND is universal", () => {
  const nand = GATES.NAND.fn;
  const not = (a: boolean) => nand(a, a);
  const bits = [false, true];

  it("builds NOT, AND, and OR out of NANDs alone", () => {
    for (const a of bits) {
      expect(not(a)).toBe(!a);
      for (const b of bits) {
        expect(not(nand(a, b))).toBe(a && b);
        expect(nand(not(a), not(b))).toBe(a || b);
      }
    }
  });
});
