import { gaussian, rng } from "../../../lib/math";

/**
 * A tiny language model with real backpropagation. It reads the last `context` letters of a book, looks up `embed`
 * numbers for each, passes them through one hidden layer, and predicts the next letter.
 *
 * All parameters live in one flat array, so a gradient norm, a clip, an AdamW step, and a checkpoint are plain loops.
 */
export type Shape = { readonly context: number; readonly embed: number; readonly hidden: number };

export const ALPHABET = " '!,.?abcdefghijklmnopqrstuvwxyz";
const V = ALPHABET.length;

/** Turns text into letter numbers. Every character must be in `ALPHABET`. */
export const encode = (text: string) => Uint8Array.from(text, (c) => ALPHABET.indexOf(c));

type Layout = { embed: number; w1: number; b1: number; w2: number; b2: number; size: number };
/** Where each block starts in the flat array. */
export function layout({ context, embed, hidden }: Shape): Layout {
  const w1 = V * embed;
  const b1 = w1 + context * embed * hidden;
  const w2 = b1 + hidden;
  const b2 = w2 + hidden * V;
  return { embed: 0, w1, b1, w2, b2, size: b2 + V };
}
export const countParameters = (s: Shape) => layout(s).size;

/** Random starting weights. `gain` 1 keeps the signal at a steady size from layer to layer. */
export function start(shape: Shape, seed: number, gain = 1): Float64Array {
  const rand = rng(seed);
  const at = layout(shape);
  const p = new Float64Array(at.size);
  for (let i = 0; i < at.w1; i++) p[i] = gaussian(rand) * gain;
  for (let i = at.w1; i < at.b1; i++) p[i] = (gaussian(rand) * gain) / Math.sqrt(shape.context * shape.embed);
  for (let i = at.w2; i < at.b2; i++) p[i] = (gaussian(rand) * gain * 0.1) / Math.sqrt(shape.hidden);
  return p;
}

/** Rounds a number the way a number format would. */
export type Round = (x: number) => number;

/**
 * The average loss, in nats, of predicting the letter at each position in `at` from the letters before it. With `grad`,
 * adds the gradient of that average into it.
 */
export function lossOf(shape: Shape, p: Float64Array, text: Uint8Array, at: ArrayLike<number>, grad?: Float64Array, round?: Round): number {
  const { context: K, embed: E, hidden: H } = shape;
  const o = layout(shape);
  const n = K * E;
  const x = new Float64Array(n);
  const h = new Float64Array(H);
  const z = new Float64Array(V);
  const dh = new Float64Array(H);
  const dx = new Float64Array(n);
  const share = 1 / at.length;
  let total = 0;
  for (let b = 0; b < at.length; b++) {
    const pos = at[b]!;
    for (let k = 0; k < K; k++) {
      const from = text[pos - K + k]! * E;
      for (let e = 0; e < E; e++) x[k * E + e] = p[from + e]!;
    }
    for (let j = 0; j < H; j++) {
      let s = p[o.b1 + j]!;
      const row = o.w1 + j * n;
      for (let i = 0; i < n; i++) s += p[row + i]! * x[i]!;
      if (round) s = round(s);
      h[j] = s > 0 ? s : 0;
    }
    let top = -Infinity;
    for (let c = 0; c < V; c++) {
      let s = p[o.b2 + c]!;
      const row = o.w2 + c * H;
      for (let j = 0; j < H; j++) s += p[row + j]! * h[j]!;
      z[c] = round ? round(s) : s;
      if (z[c]! > top || Number.isNaN(z[c]!)) top = z[c]!;
    }
    let sum = 0;
    for (let c = 0; c < V; c++) sum += z[c] = Math.exp(z[c]! - top);
    const target = text[pos]!;
    total -= Math.log(z[target]! / sum);
    if (!grad) continue;
    dh.fill(0);
    for (let c = 0; c < V; c++) {
      let d = (z[c]! / sum - (c === target ? 1 : 0)) * share;
      if (round) d = round(d);
      grad[o.b2 + c]! += d;
      const row = o.w2 + c * H;
      for (let j = 0; j < H; j++) {
        grad[row + j]! += d * h[j]!;
        dh[j]! += d * p[row + j]!;
      }
    }
    dx.fill(0);
    for (let j = 0; j < H; j++) {
      if (h[j]! <= 0) continue;
      const d = dh[j]!;
      grad[o.b1 + j]! += d;
      const row = o.w1 + j * n;
      for (let i = 0; i < n; i++) {
        grad[row + i]! += d * x[i]!;
        dx[i]! += d * p[row + i]!;
      }
    }
    for (let k = 0; k < K; k++) {
      const from = text[pos - K + k]! * E;
      for (let e = 0; e < E; e++) grad[from + e]! += dx[k * E + e]!;
    }
  }
  return total * share;
}

export type AdamW = { readonly b1: number; readonly b2: number; readonly eps: number; readonly decay: number };
export const ADAMW: AdamW = { b1: 0.9, b2: 0.95, eps: 1e-8, decay: 0.01 };
/** AdamW's memory: the recent average of each gradient and of its square, and the number of steps so far. */
export type Memory = { m: Float64Array; v: Float64Array; t: number };
export const newMemory = (size: number): Memory => ({ m: new Float64Array(size), v: new Float64Array(size), t: 0 });

/** One AdamW step, in place. The weight decay shrinks each parameter directly and never enters the averages. */
export function adamwStep(p: Float64Array, g: Float64Array, s: Memory, rate: number, { b1, b2, eps, decay }: AdamW = ADAMW): void {
  s.t++;
  const [c1, c2] = [1 - b1 ** s.t, 1 - b2 ** s.t];
  for (let i = 0; i < p.length; i++) {
    const m = (s.m[i] = b1 * s.m[i]! + (1 - b1) * g[i]!);
    const v = (s.v[i] = b2 * s.v[i]! + (1 - b2) * g[i]! * g[i]!);
    p[i] = p[i]! * (1 - rate * decay) - (rate * (m / c1)) / (Math.sqrt(v / c2) + eps);
  }
}

export const normOf = (g: Float64Array) => {
  let s = 0;
  for (let i = 0; i < g.length; i++) s += g[i]! * g[i]!;
  return Math.sqrt(s);
};

/** Shrinks the whole gradient to length `max` when it is longer. Returns the length it had before. */
export function clip(g: Float64Array, max: number): number {
  const norm = normOf(g);
  if (norm > max) for (let i = 0; i < g.length; i++) g[i]! *= max / norm;
  return norm;
}

/** Random places in `text` that have a full context before them. */
export function drawBatch(rand: () => number, text: Uint8Array, context: number, size: number): Int32Array {
  return Int32Array.from({ length: size }, () => context + Math.floor(rand() * (text.length - context)));
}
