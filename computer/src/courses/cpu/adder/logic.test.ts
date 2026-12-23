import { describe, expect, it } from "vitest";
import { fromBits, fullAdd, halfAdd, rippleAdd, rippleTrace, settleTime, toBits } from "./logic";

const all4Bit = Array.from({ length: 16 }, (_, n) => n);

describe("binary numbers", () => {
  it("writes numbers with the 8s place first", () => {
    expect(toBits(5)).toEqual([false, true, false, true]);
    expect(toBits(15)).toEqual([true, true, true, true]);
    expect(toBits(0)).toEqual([false, false, false, false]);
  });

  it("reads bits back into the same number", () => {
    for (const n of all4Bit) expect(fromBits(toBits(n))).toBe(n);
  });
});

describe("half adder", () => {
  it("adds two bits into a carry and a sum", () => {
    const table = [
      [false, false, 0],
      [false, true, 1],
      [true, false, 1],
      [true, true, 2],
    ] as const;
    for (const [a, b, total] of table) {
      const { sum, carry } = halfAdd(a, b);
      expect((carry ? 2 : 0) + (sum ? 1 : 0)).toBe(total);
    }
  });

  it("turns 1 + 1 into 10: sum 0, carry 1", () => {
    expect(halfAdd(true, true)).toEqual({ sum: false, carry: true });
  });
});

describe("full adder", () => {
  it("adds three bits", () => {
    const bits = [false, true];
    for (const a of bits)
      for (const b of bits)
        for (const c of bits) {
          const { sum, carry } = fullAdd(a, b, c);
          expect((carry ? 2 : 0) + (sum ? 1 : 0)).toBe(Number(a) + Number(b) + Number(c));
        }
  });
});

describe("4-bit ripple-carry adder", () => {
  it("matches a + b for all 256 pairs, wrapping and flagging overflow past 15", () => {
    for (const a of all4Bit)
      for (const b of all4Bit) {
        const r = rippleAdd(a, b);
        expect(r.sum).toBe((a + b) % 16);
        expect(r.overflow).toBe(a + b > 15);
      }
  });

  it("works the ones column first and passes each carry to the next column", () => {
    for (const a of all4Bit)
      for (const b of all4Bit) {
        const { steps, overflow } = rippleAdd(a, b);
        expect(steps.map((s) => s.place)).toEqual([1, 2, 4, 8]);
        expect(steps[0]!.carryIn).toBe(false);
        steps.slice(1).forEach((s, i) => expect(s.carryIn).toBe(steps[i]!.carryOut));
        expect(steps[3]!.carryOut).toBe(overflow);
      }
  });

  it("adds 5 + 6 = 11 with one carry out of the 4s column", () => {
    const { steps, sum, overflow } = rippleAdd(5, 6);
    expect(sum).toBe(11);
    expect(overflow).toBe(false);
    expect(steps.map((s) => s.carryOut)).toEqual([false, false, true, false]);
  });

  it("overflows 9 + 8 = 17 down to 1", () => {
    expect(rippleAdd(9, 8)).toMatchObject({ sum: 1, overflow: true });
  });
});

describe("ripple adder at the gate level", () => {
  it("gives the same sum and overflow as the column view", () => {
    for (let a = 0; a <= 15; a++)
      for (let b = 0; b <= 15; b++) {
        const trace = rippleTrace(a, b);
        const sum = trace.reduce((n, c, i) => n + (c.sum.value ? 2 ** i : 0), 0);
        expect(sum).toBe(rippleAdd(a, b).sum);
        expect(trace.at(-1)!.carryOut.value).toBe(rippleAdd(a, b).overflow);
      }
  });

  it("makes each column wait for the carry from its right", () => {
    const trace = rippleTrace(5, 6);
    expect(trace.map((c) => c.sum.t)).toEqual([2, 4, 6, 8]);
    expect(trace.map((c) => c.carryOut.t)).toEqual([3, 5, 7, 9]);
    expect(settleTime(trace)).toBe(9);
  });
});
