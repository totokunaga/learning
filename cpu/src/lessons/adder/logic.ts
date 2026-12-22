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
