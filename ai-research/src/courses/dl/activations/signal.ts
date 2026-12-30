import { gaussian, range, rng } from "../../../lib/math";
import { CURVES, type CurveId } from "./curves";

export type NormId = "none" | "layer" | "rms";
export type Setup = { readonly curve: CurveId; readonly norm: NormId; /** Weights have standard deviation `scale / sqrt(WIDTH)`. */ readonly scale: number };

export const WIDTH = 64;
export const DEPTH = 30;
const EXAMPLES = 24;
/** How many values of each layer the page draws. */
const SHOWN = 26;

export type LayerSignal = {
  /** The standard deviation of all the layer's outputs. */
  readonly spread: number;
  /** The typical size of the gradient that arrives here, when the last layer gets 1. */
  readonly gradient: number;
  readonly sample: readonly number[];
};

const rms = (v: Float64Array) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
const sd = (v: Float64Array) => {
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length);
};

/** Pushes random inputs through `DEPTH` layers of random weights, and a random gradient back. Nothing is trained. */
export function push({ curve, norm, scale }: Setup): LayerSignal[] {
  const rand = rng(4);
  const { f, slope } = CURVES[curve];
  const weights = range(DEPTH).map(() => Float64Array.from({ length: WIDTH * WIDTH }, () => (gaussian(rand) * scale) / Math.sqrt(WIDTH)));
  const all = range(DEPTH + 1).map(() => new Float64Array(EXAMPLES * WIDTH));
  const back = range(DEPTH + 1).map(() => new Float64Array(EXAMPLES * WIDTH));

  for (let e = 0; e < EXAMPLES; e++) {
    let a = Float64Array.from({ length: WIDTH }, () => gaussian(rand));
    all[0]!.set(a, e * WIDTH);
    /** What the way back needs: the slope of the curve at each neuron, the normalized sum, and what it was divided by. */
    const kept = weights.map((w, l) => {
      const z = new Float64Array(WIDTH);
      for (let o = 0; o < WIDTH; o++) for (let i = 0; i < WIDTH; i++) z[o]! += w[o * WIDTH + i]! * a[i]!;
      const middle = norm === "layer" ? z.reduce((s, x) => s + x, 0) / WIDTH : 0;
      const size = norm === "none" ? 1 : (norm === "layer" ? sd(z) : rms(z)) + 1e-30;
      const n = z.map((x) => (x - middle) / size);
      a = n.map(f);
      all[l + 1]!.set(a, e * WIDTH);
      return { d: n.map(slope), n, size };
    });

    let g = Float64Array.from({ length: WIDTH }, () => gaussian(rand));
    back[DEPTH]!.set(g, e * WIDTH);
    for (let l = DEPTH - 1; l >= 0; l--) {
      const { d, n, size } = kept[l]!;
      let dn = g.map((x, o) => x * d[o]!);
      if (norm !== "none") {
        const along = dn.reduce((s, x, o) => s + x * n[o]!, 0) / WIDTH;
        const middle = norm === "layer" ? dn.reduce((s, x) => s + x, 0) / WIDTH : 0;
        dn = dn.map((x, o) => (x - middle - n[o]! * along) / size);
      }
      const next = new Float64Array(WIDTH);
      for (let o = 0; o < WIDTH; o++) for (let i = 0; i < WIDTH; i++) next[i]! += weights[l]![o * WIDTH + i]! * dn[o]!;
      g = next;
      back[l]!.set(g, e * WIDTH);
    }
  }
  const last = rms(back[DEPTH]!);
  return all.map((v, l) => ({ spread: sd(v), gradient: rms(back[l]!) / last, sample: Array.from(v.filter((_, k) => k % Math.floor(v.length / SHOWN) === 0).slice(0, SHOWN)) }));
}

export type Health = "faded" | "exploded" | "healthy";
export const health = (size: number): Health => (size < 1e-3 ? "faded" : size > 1e3 ? "exploded" : "healthy");
