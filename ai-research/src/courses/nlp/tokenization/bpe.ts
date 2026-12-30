/**
 * Byte-pair encoding, the way GPT-2 does it. A symbol is a string, and joining two symbols joins their strings. For real
 * text each character of a symbol is one byte (0 to 255), so any language and any emoji can be written.
 */
export type Word = { symbols: readonly string[]; count: number };
export type Pair = { a: string; b: string; count: number };

const key = (a: string, b: string) => `${a}\u0000${b}`;

/** Every pair of neighbors with how often it occurs, from the most common. Ties keep the order of first appearance. */
export function pairCounts(words: readonly Word[]): Pair[] {
  const found = new Map<string, Pair>();
  for (const { symbols, count } of words)
    for (let i = 0; i + 1 < symbols.length; i++) {
      const [a, b] = [symbols[i]!, symbols[i + 1]!];
      const p = found.get(key(a, b));
      if (p) p.count += count;
      else found.set(key(a, b), { a, b, count });
    }
  return [...found.values()].sort((x, y) => y.count - x.count);
}

/** Joins each neighbor pair (a, b), from left to right. */
export function mergeIn(symbols: readonly string[], a: string, b: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < symbols.length; i++) {
    if (symbols[i] === a && symbols[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(symbols[i]!);
  }
  return out;
}
export const mergeAll = (words: readonly Word[], a: string, b: string): Word[] => words.map((w) => ({ ...w, symbols: mergeIn(w.symbols, a, b) }));

/** All pieces needed to write the text, repeats included. */
export const pieceCount = (words: readonly Word[]) => words.reduce((n, w) => n + w.symbols.length * w.count, 0);

/**
 * Finds up to `n` merges, always joining the most common pair. It keeps a running count per pair and looks again only at
 * the words that hold the pair just joined, which is what makes training on a book quick.
 */
export function train(start: readonly Word[], n: number): Pair[] {
  const words = start.map((w) => ({ symbols: [...w.symbols], count: w.count }));
  const pairs = new Map<string, Pair & { at: Set<number> }>();
  const add = (i: number, sign: 1 | -1) => {
    const { symbols, count } = words[i]!;
    for (let j = 0; j + 1 < symbols.length; j++) {
      const [a, b] = [symbols[j]!, symbols[j + 1]!];
      const k = key(a, b);
      let p = pairs.get(k);
      if (!p) pairs.set(k, (p = { a, b, count: 0, at: new Set() }));
      p.count += sign * count;
      if (sign === 1) p.at.add(i);
    }
  };
  words.forEach((_, i) => add(i, 1));
  const merges: Pair[] = [];
  while (merges.length < n) {
    let best: (Pair & { at: Set<number> }) | undefined;
    for (const p of pairs.values()) if (!best || p.count > best.count) best = p;
    if (!best || best.count < 2) break;
    merges.push({ a: best.a, b: best.b, count: best.count });
    for (const i of best.at) {
      add(i, -1);
      words[i]!.symbols = mergeIn(words[i]!.symbols, best.a, best.b);
      add(i, 1);
    }
    pairs.delete(key(best.a, best.b));
  }
  return merges;
}

/** Splits one word with the learned merges, always applying the one that was learned first. */
export function split(symbols: readonly string[], ranks: ReadonlyMap<string, number>): readonly string[] {
  let now = symbols;
  for (;;) {
    let best = Infinity;
    let at = -1;
    for (let i = 0; i + 1 < now.length; i++) {
      const r = ranks.get(key(now[i]!, now[i + 1]!));
      if (r !== undefined && r < best) [best, at] = [r, i];
    }
    if (at < 0) return now;
    now = mergeIn(now, now[at]!, now[at + 1]!);
  }
}
export const ranksOf = (merges: readonly Pair[]): ReadonlyMap<string, number> => new Map(merges.map((m, i) => [key(m.a, m.b), i]));
