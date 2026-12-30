import { gaussian, rng } from "../../../lib/math";
import { type Node, Tape, weights } from "../shared/grad";

export type Shape = { vocabulary: number; context: number; size: number; heads: number; layers: number; hidden: number };
type Block = { gain1: Node; bias1: Node; q: Node; k: Node; v: Node; o: Node; gain2: Node; bias2: Node; up: Node; upBias: Node; down: Node; downBias: Node };
/** GPT-2 at toy size: learned positions, layer norm before each part, GELU, and one table for both ends. */
export type Tiny = { shape: Shape; tokens: Node; positions: Node; blocks: readonly Block[]; gain: Node; bias: Node };

export function create(shape: Shape, seed: number): Tiny {
  const rand = rng(seed);
  const normal = (r: number, c: number, s: number) => weights(r, c, () => gaussian(rand) * s);
  const { size, hidden, layers } = shape;
  const ones = () => weights(1, size, () => 1);
  const zeros = (c = size) => weights(1, c);
  const small = 0.12 / Math.sqrt(2 * layers);
  return {
    shape,
    tokens: normal(shape.vocabulary, size, 0.12),
    positions: normal(shape.context, size, 0.12),
    blocks: Array.from({ length: layers }, () => ({
      gain1: ones(), bias1: zeros(), q: normal(size, size, 0.2), k: normal(size, size, 0.2), v: normal(size, size, 0.2), o: normal(size, size, small),
      gain2: ones(), bias2: zeros(), up: normal(size, hidden, 0.2), upBias: zeros(hidden), down: normal(hidden, size, small), downBias: zeros(),
    })),
    gain: ones(),
    bias: zeros(),
  };
}
export const tables = (m: Tiny): Node[] => [m.tokens, m.positions, ...m.blocks.flatMap((b) => Object.values(b)), m.gain, m.bias];

const gelu = (x: number) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));
const geluSlope = (x: number) => (gelu(x + 1e-5) - gelu(x - 1e-5)) / 2e-5;

export type Part = "attention" | "mlp";
/** One stop on the way up. `x` is the residual stream after the stop, and `added` is what the stop added to it. */
export type Stop = { id: string; block: number; part: Part | "embed"; x: Node; added: Node; look?: Node[] };
type Trace = { stops: Stop[]; logits: Node };

/** Runs the model on token ids. A part whose id is in `cut` adds nothing. */
export function run(m: Tiny, ids: readonly number[], tape: Tape, cut: ReadonlySet<string> = new Set()): Trace {
  const { size, heads } = m.shape;
  const width = size / heads;
  let x = tape.add(tape.rows(m.tokens, ids), tape.rows(m.positions, ids.map((_, i) => i)));
  const stops: Stop[] = [{ id: "embed", block: 0, part: "embed", x, added: x }];
  m.blocks.forEach((b, i) => {
    const seen = tape.norm(x, b.gain1, b.bias1);
    const [q, k, v] = [tape.matmul(seen, b.q), tape.matmul(seen, b.k), tape.matmul(seen, b.v)];
    const look: Node[] = [];
    const outs = Array.from({ length: heads }, (_, h) => {
      const part = (n: Node) => tape.cols(n, h * width, (h + 1) * width);
      const scores = tape.map(tape.matmul(part(q), tape.transpose(part(k))), (s) => s / Math.sqrt(width), () => 1 / Math.sqrt(width));
      const w = tape.softmax(scores, (row, col) => col <= row);
      look.push(w);
      return tape.matmul(w, part(v));
    });
    const attended = tape.matmul(tape.joinCols(outs), b.o);
    if (!cut.has(`attention${i}`)) x = tape.add(x, attended);
    stops.push({ id: `attention${i}`, block: i + 1, part: "attention", x, added: attended, look });
    const wide = tape.map(tape.add(tape.matmul(tape.norm(x, b.gain2, b.bias2), b.up), b.upBias), gelu, geluSlope);
    const thought = tape.add(tape.matmul(wide, b.down), b.downBias);
    if (!cut.has(`mlp${i}`)) x = tape.add(x, thought);
    stops.push({ id: `mlp${i}`, block: i + 1, part: "mlp", x, added: thought });
  });
  return { stops, logits: guess(m, x, tape) };
}
/** Turns any point of the residual stream into one logit per word, as the end of the model does. */
export const guess = (m: Tiny, x: Node, tape: Tape) => tape.matmul(tape.norm(x, m.gain, m.bias), tape.transpose(m.tokens));

/**
 * Whether the chances `now` still give the usual answer, the top word of `usual`, at least `share` of the chance it had.
 * Two words that were nearly tied may swap places and still count as the same answer.
 */
export function keepsAnswer(usual: readonly number[], now: readonly number[], share = 0.7): boolean {
  const top = usual.indexOf(Math.max(...usual));
  return now[top]! > usual[top]! * share;
}
