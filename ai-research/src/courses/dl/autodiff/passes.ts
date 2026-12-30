import { gaussian, range, rng, type Mat } from "../../../lib/math";

/** `f(x) = tanh(Wx)`, a layer with `n` inputs and `m` outputs. Its weights and inputs are random. */
export type Layer = { readonly w: Mat; readonly x: readonly number[] };
export const makeLayer = (n: number, m: number): Layer => {
  const rand = rng(n * 31 + m);
  return { w: range(m).map(() => range(n).map(() => gaussian(rand) * 0.8)), x: range(n).map(() => gaussian(rand) * 0.4) };
};

const slopes = ({ w, x }: Layer) => w.map((row) => 1 - Math.tanh(row.reduce((s, v, j) => s + v * x[j]!, 0)) ** 2);

/** One forward-mode pass. It answers how every output changes with input `j`, which is column `j` of the table. */
export const forwardPass = (l: Layer, j: number): number[] => {
  const tangent = l.x.map((_, k) => (k === j ? 1 : 0));
  const d = slopes(l);
  return l.w.map((row, i) => d[i]! * row.reduce((s, v, k) => s + v * tangent[k]!, 0));
};
/** One reverse-mode pass. It answers how output `i` changes with every input, which is row `i` of the table. */
export const reversePass = (l: Layer, i: number): number[] => {
  const back = slopes(l).map((d, k) => (k === i ? d : 0));
  return l.x.map((_, k) => l.w.reduce((s, row, r) => s + row[k]! * back[r]!, 0));
};

export type Unit = "ms" | "s" | "min" | "h" | "days" | "years";
const UNITS: readonly (readonly [Unit, number])[] = [["years", 365.25 * 864e5], ["days", 864e5], ["h", 36e5], ["min", 6e4], ["s", 1000], ["ms", 1]];
/** How long `count` passes take at one millisecond each, in the largest unit that fits. */
export function duration(count: number): { amount: number; unit: Unit } {
  const [unit, size] = UNITS.find(([, s]) => count >= s) ?? UNITS.at(-1)!;
  return { amount: count / size, unit };
}
