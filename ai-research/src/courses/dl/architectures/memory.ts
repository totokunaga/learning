import { gaussian, rng } from "../../../lib/math";

export type CellId = "rnn" | "lstm";
export const WORDS = 24;

/** Every word after the first one, as one made-up number each. They are the same whatever the first word was. */
const REST = (() => {
  const rand = rng(9);
  return Array.from({ length: WORDS - 1 }, () => gaussian(rand) * 0.5);
})();

/**
 * The hidden state after each word, when the first word is `first`.
 * `keep` is the weight on the old state in the RNN, and the forget gate in the LSTM.
 * The LSTM's input gate is set by hand: 1 for the first word and 0.1 for the rest. A trained one computes its gates.
 */
export function read(cell: CellId, keep: number, first: 1 | -1): number[] {
  let state = 0;
  return [first, ...REST].map((x, t) => {
    if (cell === "rnn") return (state = Math.tanh(keep * state + x));
    state = keep * state + (t === 0 ? 1 : 0.1) * x;
    return Math.tanh(state);
  });
}
/** How far apart the two states are after each word. At 0, nothing is left of the first word. */
export const gap = (cell: CellId, keep: number): number[] => {
  const b = read(cell, keep, -1);
  return read(cell, keep, 1).map((v, t) => Math.abs(v - b[t]!));
};
