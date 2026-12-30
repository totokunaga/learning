import { describe, expect, it } from "vitest";
import { forwardMode, parse, record, reverseMode, variables, type Expr, type Tape } from "./engine";
import { error } from "./numeric";
import { duration, forwardPass, makeLayer, reversePass } from "./passes";

const expr = (s: string): Expr => {
  const p = parse(s);
  if (!p.ok) throw new Error(`${s}: ${p.error.kind}`);
  return p.expr;
};
const AT = { a: 2, b: -1, c: 3 };
const value = (s: string, at: Record<string, number> = AT) => record(expr(s), at).at(-1)!.value;
const gradOf = (tape: Tape, name: string) => reverseMode(tape).at(-1)!.slopes[tape.findIndex((s) => s.name === name)];

describe("reading an expression", () => {
  it("follows the usual order of operations", () => {
    expect(value("a + b * c")).toBe(-1);
    expect(value("(a + b) * c")).toBe(3);
    expect(value("c - a - b")).toBe(2);
    expect(value("-a^2")).toBe(-4);
    expect(value("2 × a ÷ 4")).toBe(1);
  });
  it("says what is wrong with a broken one", () => {
    const kind = (s: string) => {
      const p = parse(s);
      return p.ok ? "ok" : p.error.kind;
    };
    expect(kind("")).toBe("empty");
    expect(kind("(a + b")).toBe("end");
    expect(kind("a +* b")).toBe("unexpected");
    expect(kind("a $ b")).toBe("unexpected");
    expect(kind("foo(a)")).toBe("unknown");
  });
});

describe("the engine", () => {
  const cases = ["tanh(a * b + c)", "a * b + a", "(a - b)^2", "exp(b) * sin(a) / c", "log(a) - relu(b * c)", "a^3 - 2 * a"];
  it.each(cases)("agrees with a small nudge, in both modes: %s", (s) => {
    const tape = record(expr(s), AT);
    for (const name of variables(tape)) {
      const h = 1e-6;
      const measured = (value(s, { ...AT, [name]: AT[name as "a"] + h }) - value(s, { ...AT, [name]: AT[name as "a"] - h })) / (2 * h);
      expect(gradOf(tape, name)).toBeCloseTo(measured, 5);
      expect(forwardMode(tape, name).at(-1)!.slopes.at(-1)).toBeCloseTo(measured, 5);
    }
  });
  it("adds the two contributions when a variable is used twice", () => {
    expect(gradOf(record(expr("a * b + a"), AT), "a")).toBe(AT.b + 1);
  });
});

describe("numerical differentiation", () => {
  it("is worst at both ends and best in between", () => {
    expect(error(1e-8, "float64")).toBeLessThan(1e-7);
    expect(error(0.1, "float64")).toBeGreaterThan(1e-2);
    expect(error(1e-15, "float64")).toBeGreaterThan(1e-2);
  });
  it("never gets more than about four digits right with 32-bit numbers", () => {
    const best = Math.min(...Array.from({ length: 81 }, (_, i) => error(10 ** (-i / 10), "float32")));
    expect(best).toBeGreaterThan(1e-7);
    expect(error(1e-8, "float32")).toBeGreaterThan(0.1);
  });
});

describe("filling the table of slopes", () => {
  it("gives the same table by columns and by rows", () => {
    const l = makeLayer(5, 3);
    const rows = [0, 1, 2].map((i) => reversePass(l, i));
    for (let j = 0; j < 5; j++) forwardPass(l, j).forEach((v, i) => expect(v).toBeCloseTo(rows[i]![j]!, 12));
  });
  it("turns a count of passes into a readable time", () => {
    expect(duration(1)).toEqual({ amount: 1, unit: "ms" });
    expect(duration(7e9).unit).toBe("days");
    expect(duration(7e9).amount).toBeCloseTo(81, 0);
  });
});
