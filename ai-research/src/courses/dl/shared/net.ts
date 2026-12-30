import { gaussian, relu, rng, sigmoid } from "../../../lib/math";

/** A small fully connected network with real backpropagation. Several pages of this phase train one. */
export type Act = "none" | "relu" | "tanh" | "sigmoid";

/** `d` takes the input `z` and the output `a` of the curve, whichever is cheaper to use. */
export const ACTS: Readonly<Record<Act, { f: (z: number) => number; d: (z: number, a: number) => number }>> = {
  none: { f: (z) => z, d: () => 1 },
  relu: { f: relu, d: (z) => (z > 0 ? 1 : 0) },
  tanh: { f: Math.tanh, d: (_, a) => 1 - a * a },
  sigmoid: { f: sigmoid, d: (_, a) => a * (1 - a) },
};

export type Layer = {
  readonly nIn: number;
  readonly nOut: number;
  readonly act: Act;
  /** Adds the layer's input to its output. Needs `nIn === nOut`. */
  readonly skip: boolean;
  /** Row by row: the weight from input `i` to output `o` is at `o * nIn + i`. */
  readonly w: Float64Array;
  readonly b: Float64Array;
};
export type Net = readonly Layer[];
export type Grads = readonly { readonly w: Float64Array; readonly b: Float64Array }[];

/** `sizes` runs from input to output. Weights are random with standard deviation `gain / sqrt(nIn)`, and biases start at 0. */
export function makeNet(sizes: readonly number[], act: Act, seed: number, { gain = 1, skip = false }: { gain?: number; skip?: boolean } = {}): Net {
  const rand = rng(seed);
  return sizes.slice(1).map((nOut, l) => {
    const nIn = sizes[l]!;
    const last = l === sizes.length - 2;
    return {
      nIn,
      nOut,
      act: last ? "none" : act,
      skip: skip && !last && nIn === nOut,
      w: Float64Array.from({ length: nIn * nOut }, () => (gaussian(rand) * gain) / Math.sqrt(nIn)),
      b: new Float64Array(nOut),
    };
  });
}

/** `z[l]` holds layer `l`'s totals. `a[l]` holds its input, so `a[net.length]` is the output of the network. */
export type Trace = { readonly z: readonly Float64Array[]; readonly a: readonly Float64Array[] };

export function forward(net: Net, x: ArrayLike<number>): Trace {
  const a: Float64Array[] = [Float64Array.from(x)];
  const z: Float64Array[] = [];
  net.forEach((l, i) => {
    const from = a[i]!;
    const sums = new Float64Array(l.nOut);
    const out = new Float64Array(l.nOut);
    for (let o = 0; o < l.nOut; o++) {
      let s = l.b[o]!;
      for (let k = 0; k < l.nIn; k++) s += l.w[o * l.nIn + k]! * from[k]!;
      sums[o] = s;
      out[o] = ACTS[l.act].f(s) + (l.skip ? from[o]! : 0);
    }
    z.push(sums);
    a.push(out);
  });
  return { z, a };
}

export const predict = (net: Net, x: ArrayLike<number>) => forward(net, x).a[net.length]!;

export const zeroGrads = (net: Net): Grads => net.map((l) => ({ w: new Float64Array(l.w.length), b: new Float64Array(l.nOut) }));

/** Adds one example's gradients into `grads`. `dOut` is the slope of the loss for each output. */
export function backward(net: Net, { z, a }: Trace, dOut: ArrayLike<number>, grads: Grads): void {
  let d = Float64Array.from(dOut);
  for (let i = net.length - 1; i >= 0; i--) {
    const l = net[i]!;
    const from = a[i]!;
    const g = grads[i]!;
    const back = new Float64Array(l.nIn);
    for (let o = 0; o < l.nOut; o++) {
      const curve = ACTS[l.act].f(z[i]![o]!);
      const dz = d[o]! * ACTS[l.act].d(z[i]![o]!, curve);
      g.b[o]! += dz;
      for (let k = 0; k < l.nIn; k++) {
        g.w[o * l.nIn + k]! += dz * from[k]!;
        back[k]! += dz * l.w[o * l.nIn + k]!;
      }
      if (l.skip) back[o]! += d[o]!;
    }
    d = back;
  }
}

/** One step of gradient descent. Changes the weights in place. */
export function descend(net: Net, grads: Grads, rate: number): void {
  net.forEach((l, i) => {
    const g = grads[i]!;
    for (let k = 0; k < l.w.length; k++) l.w[k]! -= rate * g.w[k]!;
    for (let k = 0; k < l.b.length; k++) l.b[k]! -= rate * g.b[k]!;
  });
}

export const copyNet = (net: Net): Net => net.map((l) => ({ ...l, w: l.w.slice(), b: l.b.slice() }));
