import { dot, norm, range, rng, sampleIndex, sigmoid } from "../../../lib/math";

export type Vec = readonly number[];
export type Embeddings = ReadonlyMap<string, Vec>;
export const cosine = (a: Vec, b: Vec) => dot(a, b) / (norm(a) * norm(b));

/**
 * Leaves out words that make up more than `share` of the text, such as "the". They stand next to everything, so they say
 * nothing about their neighbors. Word2vec drops most of them at random. This drops all of them.
 */
export function dropCommon(sentences: readonly (readonly string[])[], share = 0.03): string[][] {
  const all = sentences.flat();
  const counts = new Map<string, number>();
  for (const w of all) counts.set(w, (counts.get(w) ?? 0) + 1);
  return sentences.map((s) => s.filter((w) => counts.get(w)! / all.length <= share));
}

export type Options = { size: number; window: number; negatives: number; rate: number; epochs: number; seed: number; snapshots: number };
export const DEFAULTS: Options = { size: 2, window: 2, negatives: 4, rate: 0.05, epochs: 80, seed: 2, snapshots: 40 };

/**
 * Word2vec's skip-gram with negative sampling. For each word and each neighbor, it raises the score of the true pair and
 * lowers the score of a few random pairs. Returns the word vectors at the start and after each snapshot.
 */
export function trainSkipGram(sentences: readonly (readonly string[])[], options: Partial<Options> = {}): Embeddings[] {
  const o = { ...DEFAULTS, ...options };
  const rand = rng(o.seed);
  const counts = new Map<string, number>();
  for (const s of sentences) for (const w of s) counts.set(w, (counts.get(w) ?? 0) + 1);
  const words = [...counts.keys()].sort();
  const index = new Map(words.map((w, i) => [w, i]));
  const noise = words.map((w) => counts.get(w)! ** 0.75);
  const start = () => words.map(() => range(o.size).map(() => (rand() - 0.5) * 0.6));
  const [center, outside] = [start(), start()];
  const lines = sentences.map((s) => s.map((w) => index.get(w)!));

  const snap = (): Embeddings => new Map(words.map((w, i) => [w, [...center[i]!]]));
  const frames = [snap()];
  const total = o.epochs * lines.length;
  let done = 0;
  for (const _ of range(o.epochs))
    for (const __ of lines) {
      const line = lines[Math.floor(rand() * lines.length)]!;
      line.forEach((w, i) => {
        for (let j = Math.max(0, i - o.window); j <= Math.min(line.length - 1, i + o.window); j++) {
          if (j === i) continue;
          const v = center[w]!;
          const move = range(o.size).map(() => 0);
          const push = (target: number, label: 0 | 1) => {
            const u = outside[target]!;
            const g = o.rate * (label - sigmoid(dot(u, v)));
            for (let d = 0; d < o.size; d++) {
              move[d]! += g * u[d]!;
              u[d]! += g * v[d]!;
            }
          };
          push(line[j]!, 1);
          for (let k = 0; k < o.negatives; k++) {
            const t = sampleIndex(noise, rand);
            if (t !== line[j]) push(t, 0);
          }
          for (let d = 0; d < o.size; d++) v[d]! += move[d]!;
        }
      });
      done++;
      if (done >= (frames.length * total) / o.snapshots) frames.push(snap());
    }
  return frames;
}

export type Near = { word: string; score: number };
export const nearest = (e: Embeddings, word: string, among: readonly string[]): Near[] =>
  among
    .filter((w) => w !== word && e.has(w))
    .map((w) => ({ word: w, score: cosine(e.get(word)!, e.get(w)!) }))
    .sort((a, b) => b.score - a.score);
