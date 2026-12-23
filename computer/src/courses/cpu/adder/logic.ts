import { GATES } from "../gates/logic";

export const WIDTH = 4;
export const MAX = 2 ** WIDTH - 1;

export const PLACES: readonly number[] = Array.from({ length: WIDTH }, (_, i) => 2 ** (WIDTH - 1 - i));

export function toBits(n: number): boolean[] {
  return PLACES.map((p) => (n & p) !== 0);
}

export function fromBits(bits: readonly boolean[]): number {
  return bits.reduce((n, bit) => n * 2 + (bit ? 1 : 0), 0);
}

export type BitSum = { sum: boolean; carry: boolean };

export function halfAdd(a: boolean, b: boolean): BitSum {
  return { sum: GATES.XOR.fn(a, b), carry: GATES.AND.fn(a, b) };
}

export function fullAdd(a: boolean, b: boolean, carryIn: boolean): BitSum {
  const first = halfAdd(a, b);
  const second = halfAdd(first.sum, carryIn);
  return { sum: second.sum, carry: GATES.OR.fn(first.carry, second.carry) };
}

export type ColumnStep = {
  place: number;
  a: boolean;
  b: boolean;
  carryIn: boolean;
  sum: boolean;
  carryOut: boolean;
};

export type RippleResult = {
  /** One step per column, in the order the adder works: ones column first. */
  steps: ColumnStep[];
  sum: number;
  overflow: boolean;
};

export function rippleAdd(a: number, b: number): RippleResult {
  const steps: ColumnStep[] = [];
  let carry = false;
  for (let i = 0; i < WIDTH; i++) {
    const place = 2 ** i;
    const bitA = (a & place) !== 0;
    const bitB = (b & place) !== 0;
    const out = fullAdd(bitA, bitB, carry);
    steps.push({ place, a: bitA, b: bitB, carryIn: carry, sum: out.sum, carryOut: out.carry });
    carry = out.carry;
  }
  const sum = steps.reduce((n, s) => n + (s.sum ? s.place : 0), 0);
  return { steps, sum, overflow: carry };
}

/** A wire's final value and the gate delay at which it settles. Inputs settle at 0. */
export type Signal = { value: boolean; t: number };

export type FullAdderTrace = {
  a: Signal;
  b: Signal;
  carryIn: Signal;
  /** XOR of a and b, from the first half adder. */
  partial: Signal;
  /** AND of a and b, from the first half adder. */
  carryAB: Signal;
  sum: Signal;
  /** AND of partial and carry in, from the second half adder. */
  carryPartial: Signal;
  carryOut: Signal;
};

const gate = (fn: (x: boolean, y: boolean) => boolean, x: Signal, y: Signal): Signal => ({
  value: fn(x.value, y.value),
  t: Math.max(x.t, y.t) + 1,
});

/** Gate-level view of rippleAdd, ones column first. Every gate takes one step once its slowest input settles. */
export function rippleTrace(a: number, b: number): FullAdderTrace[] {
  const out: FullAdderTrace[] = [];
  let carryIn: Signal = { value: false, t: 0 };
  for (let i = 0; i < WIDTH; i++) {
    const bitA: Signal = { value: (a & (2 ** i)) !== 0, t: 0 };
    const bitB: Signal = { value: (b & (2 ** i)) !== 0, t: 0 };
    const partial = gate(GATES.XOR.fn, bitA, bitB);
    const carryAB = gate(GATES.AND.fn, bitA, bitB);
    const sum = gate(GATES.XOR.fn, partial, carryIn);
    const carryPartial = gate(GATES.AND.fn, partial, carryIn);
    const carryOut = gate(GATES.OR.fn, carryAB, carryPartial);
    out.push({ a: bitA, b: bitB, carryIn, partial, carryAB, sum, carryPartial, carryOut });
    carryIn = carryOut;
  }
  return out;
}

export const settleTime = (trace: readonly FullAdderTrace[]) => Math.max(...trace.flatMap((c) => [c.sum.t, c.carryOut.t]));
