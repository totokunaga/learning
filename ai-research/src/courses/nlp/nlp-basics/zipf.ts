import { mean, sum } from "../../../lib/math";

export type Ranked = { word: string; count: number };

/** Every different word with its count, from the most common. Ties keep the order of first appearance. */
export function rankWords(words: readonly string[]): Ranked[] {
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count);
}

/** The points a line is fitted to, on log scales. Words past rank 1,000 are nearly all seen once or twice, so they say little. */
const logPoints = (ranked: readonly Ranked[]) =>
  sampleRanks(ranked.length)
    .filter((r) => r <= 1000)
    .map((r) => [Math.log(r), Math.log(ranked[r - 1]!.count)] as const);

/** The best straight line's slope on log scales. Zipf's law says -1. */
export function logSlope(ranked: readonly Ranked[]): number {
  const p = logPoints(ranked);
  const [mx, my] = [mean(p.map(([x]) => x)), mean(p.map(([, y]) => y))];
  return sum(p.map(([x, y]) => (x - mx) * (y - my))) / sum(p.map(([x]) => (x - mx) ** 2));
}

/** Zipf's law as count = c / rank. Returns the c that fits these words best. */
export const zipfConstant = (ranked: readonly Ranked[]) => Math.exp(mean(logPoints(ranked).map(([x, y]) => x + y)));

export const onceOnly = (ranked: readonly Ranked[]) => ranked.filter((r) => r.count === 1).length;

/** How many words have been read at each frame: about 24 stops, each a fixed factor after the last. */
export function readingStops(total: number, frames = 24, first = 20): number[] {
  const stops = Array.from({ length: frames }, (_, i) => Math.round(first * (total / first) ** (i / (frames - 1))));
  return [...new Set(stops)];
}

/** About `n` ranks spread evenly on a log scale, so a chart does not draw thousands of dots on top of each other. */
export function sampleRanks(size: number, n = 70): number[] {
  return [...new Set(Array.from({ length: n }, (_, i) => Math.max(1, Math.round(size ** (i / (n - 1))))))];
}
