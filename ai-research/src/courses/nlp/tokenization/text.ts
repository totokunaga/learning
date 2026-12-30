import { pairCounts, ranksOf, split, train, type Pair, type Word } from "./bpe";

export const END = "<|endoftext|>";
/** GPT-2's rule for cutting text before the merges: a space sticks to the word after it, and no token crosses this cut. */
const CHUNK = / ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+/gu;

const encoder = new TextEncoder();
const toBytes = (s: string) => Array.from(encoder.encode(s), (b) => String.fromCharCode(b));
const fromBytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

export type Token = {
  id: number;
  /** The text of this token, or null when it holds only a part of a character. */
  text: string | null;
  bytes: readonly number[];
  special?: boolean;
};
export type Tokenizer = { merges: readonly Pair[] };

export function learn(text: string, n: number): Tokenizer {
  const counts = new Map<string, number>();
  for (const [chunk] of text.matchAll(CHUNK)) counts.set(chunk, (counts.get(chunk) ?? 0) + 1);
  const words: Word[] = [...counts].map(([w, count]) => ({ symbols: toBytes(w), count }));
  return { merges: train(words, n) };
}

const readable = (bytes: Uint8Array) => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
};

/**
 * Token ids 0 to 255 are the single bytes, and each merge adds the next id. The end-of-text token comes last. Uses only
 * the first `n` merges, as if training had stopped there.
 */
export function encode({ merges }: Tokenizer, text: string, n = merges.length): Token[] {
  const used = merges.slice(0, n);
  const ranks = ranksOf(used);
  const ids = new Map(used.map((m, i) => [m.a + m.b, 256 + i]));
  const plain = (part: string) =>
    [...part.matchAll(CHUNK)].flatMap(([chunk]) =>
      split(toBytes(chunk), ranks).map((s): Token => {
        const bytes = fromBytes(s);
        return { id: s.length === 1 ? bytes[0]! : ids.get(s)!, text: readable(bytes), bytes: [...bytes] };
      }),
    );
  return text.split(END).flatMap((part, i) => [...(i > 0 ? [{ id: 256 + used.length, text: END, bytes: [], special: true } satisfies Token] : []), ...plain(part)]);
}

export const decode = (tokens: readonly Token[]) => new TextDecoder().decode(Uint8Array.from(tokens.flatMap((t) => (t.special ? [...encoder.encode(END)] : t.bytes))));
export const byteLength = (s: string) => encoder.encode(s).length;
export { pairCounts };
