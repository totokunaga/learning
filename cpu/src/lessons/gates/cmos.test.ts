import { describe, expect, it } from "vitest";
import { CMOS, CMOS_KINDS, evaluate, type Inputs } from "./cmos";
import { GATES } from "./logic";

const ALL: Inputs[] = [
  { a: false, b: false },
  { a: false, b: true },
  { a: true, b: false },
  { a: true, b: true },
];

describe("CMOS gates", () => {
  it("connect the output to exactly one line for every input", () => {
    for (const kind of CMOS_KINDS)
      for (const inputs of ALL) {
        const { up, down } = evaluate(kind, inputs);
        expect(up.connected).not.toBe(down.connected);
      }
  });

  it("give the same answers as the truth tables", () => {
    for (const kind of CMOS_KINDS)
      for (const inputs of ALL) expect(evaluate(kind, inputs).out).toBe(GATES[kind].fn(inputs.a, inputs.b));
  });

  it("NOT pulls the output to the power line when its input is 0", () => {
    expect(evaluate("NOT", { a: false, b: false })).toEqual({
      up: { fets: [true], connected: true },
      down: { fets: [false], connected: false },
      out: true,
    });
  });

  it("NAND needs both nMOS on to reach ground", () => {
    expect(evaluate("NAND", { a: true, b: false }).down).toEqual({ fets: [true, false], connected: false });
    expect(evaluate("NAND", { a: true, b: true }).down.connected).toBe(true);
  });

  it("uses 2 transistors for NOT and 4 for NAND", () => {
    const count = (k: keyof typeof CMOS) => CMOS[k].pullUp.fets.length + CMOS[k].pullDown.fets.length;
    expect(count("NOT")).toBe(2);
    expect(count("NAND")).toBe(4);
  });
});
