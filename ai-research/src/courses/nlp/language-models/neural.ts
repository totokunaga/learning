import { gaussian, range, rng, softmax } from "../../../lib/math";

/** Fills the window before a sentence has enough words. */
export const START = "<start>";
export type Config = { window: number; size: number; hidden: number; seed: number };
/** `E` is one row per word, `W1` and `b1` make the hidden layer, `W2` and `b2` make one logit per word. */
export type NeuralLM = Config & { words: readonly string[]; index: ReadonlyMap<string, number>; params: { E: Float64Array; W1: Float64Array; b1: Float64Array; W2: Float64Array; b2: Float64Array } };
type Params = NeuralLM["params"];
const KEYS = ["E", "W1", "b1", "W2", "b2"] as const;

export function create(vocabulary: readonly string[], config: Config): NeuralLM {
  const words = [START, ...vocabulary];
  const rand = rng(config.seed);
  const { window, size, hidden } = config;
  const fill = (n: number, scale: number) => Float64Array.from({ length: n }, () => gaussian(rand) * scale);
  return {
    ...config,
    words,
    index: new Map(words.map((w, i) => [w, i])),
    params: { E: fill(words.length * size, 0.5), W1: fill(hidden * window * size, 1 / Math.sqrt(window * size)), b1: new Float64Array(hidden), W2: fill(words.length * hidden, 0.1), b2: new Float64Array(words.length) },
  };
}

const contextOf = (m: NeuralLM, history: readonly number[]) => range(m.window).map((i) => history[history.length - m.window + i] ?? 0);

function forward(m: NeuralLM, context: readonly number[]) {
  const { E, W1, b1, W2, b2 } = m.params;
  const { size, hidden, window } = m;
  const x = new Float64Array(window * size);
  context.forEach((w, i) => x.set(E.subarray(w * size, (w + 1) * size), i * size));
  const h = new Float64Array(hidden);
  for (let j = 0; j < hidden; j++) {
    let s = b1[j]!;
    for (let i = 0; i < x.length; i++) s += W1[j * x.length + i]! * x[i]!;
    h[j] = Math.tanh(s);
  }
  const logits = new Float64Array(m.words.length);
  for (let k = 0; k < logits.length; k++) {
    let s = b2[k]!;
    for (let j = 0; j < hidden; j++) s += W2[k * hidden + j]! * h[j]!;
    logits[k] = s;
  }
  return { x, h, logits };
}

/** One logit for every word that can come next. */
export function logitsAfter(m: NeuralLM, history: readonly string[]): number[] {
  return [...forward(m, contextOf(m, history.map((w) => m.index.get(w)!))).logits];
}

/** The loss of one example, with its gradient added to `into`. */
export function lossAndGradient(m: NeuralLM, context: readonly number[], target: number, into?: Params): number {
  const { x, h, logits } = forward(m, context);
  const p = softmax([...logits]);
  if (into) {
    const { size, hidden } = m;
    const dh = new Float64Array(hidden);
    for (let k = 0; k < p.length; k++) {
      const g = p[k]! - (k === target ? 1 : 0);
      into.b2[k]! += g;
      for (let j = 0; j < hidden; j++) {
        into.W2[k * hidden + j]! += g * h[j]!;
        dh[j]! += g * m.params.W2[k * hidden + j]!;
      }
    }
    const dx = new Float64Array(x.length);
    for (let j = 0; j < hidden; j++) {
      const g = dh[j]! * (1 - h[j]! ** 2);
      into.b1[j]! += g;
      for (let i = 0; i < x.length; i++) {
        into.W1[j * x.length + i]! += g * x[i]!;
        dx[i]! += g * m.params.W1[j * x.length + i]!;
      }
    }
    context.forEach((w, i) => {
      for (let d = 0; d < size; d++) into.E[w * size + d]! += dx[i * size + d]!;
    });
  }
  return -Math.log(p[target]!);
}

/** A word-level neural language model in the shape of Bengio and others (2003), trained with Adam. */
export function trainNeural(sentences: readonly (readonly string[])[], config: Config, epochs: number, rate = 0.01, batch = 32): NeuralLM {
  const m = create([...new Set(sentences.flat())].sort(), config);
  const examples = sentences.flatMap((s) => {
    const ids = s.map((w) => m.index.get(w)!);
    return ids.map((target, i) => ({ context: contextOf(m, ids.slice(0, i)), target }));
  });
  const rand = rng(config.seed + 1);
  const zeros = (): Params => Object.fromEntries(KEYS.map((k) => [k, new Float64Array(m.params[k].length)])) as Params;
  const [first, second] = [zeros(), zeros()];
  let step = 0;
  for (const _ of range(epochs)) {
    for (let i = examples.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [examples[i], examples[j]] = [examples[j]!, examples[i]!];
    }
    for (let at = 0; at < examples.length; at += batch) {
      const part = examples.slice(at, at + batch);
      const grad = zeros();
      for (const e of part) lossAndGradient(m, e.context, e.target, grad);
      step++;
      for (const k of KEYS) {
        const [w, g, a, b] = [m.params[k], grad[k], first[k], second[k]];
        for (let i = 0; i < w.length; i++) {
          const gi = g[i]! / part.length;
          a[i] = 0.9 * a[i]! + 0.1 * gi;
          b[i] = 0.999 * b[i]! + 0.001 * gi * gi;
          w[i]! -= (rate * (a[i]! / (1 - 0.9 ** step))) / (Math.sqrt(b[i]! / (1 - 0.999 ** step)) + 1e-8);
        }
      }
    }
  }
  return m;
}
