import { chanceOf, END, followed, logits, type WordModel } from "./lm";
import { argmax, draw, penalize, shape, type Settings } from "./warp";

/** How a text is written: at most `length` words, a repetition penalty (1 is none), and whether END stops it. */
type Options = { readonly length: number; readonly penalty: number; readonly stop: boolean };

const idsOf = (m: WordModel, words: readonly string[]) => words.flatMap((w) => (m.index.has(w) ? [m.index.get(w)!] : []));

/** Log-probabilities for the next word, after the repetition penalty on every word of the text so far. */
const scores = (m: WordModel, text: readonly string[], penalty: number) => penalize(logits(m, text), idsOf(m, text), penalty);

/** Writes word by word, each from `pick`, until the length or, if asked, until END. */
function write(m: WordModel, start: readonly string[], o: Options, pick: (scores: Float64Array) => number): string[] {
  const out: string[] = [];
  while (out.length < o.length) {
    const w = m.words[pick(scores(m, [...start, ...out], o.penalty))]!;
    out.push(w);
    if (o.stop && w === END) break;
  }
  return out;
}

/** Greedy decoding: always the most likely next word. */
export const writeGreedy = (m: WordModel, start: readonly string[], o: Options) => write(m, start, o, argmax);

/** Sampling: each word is drawn from the chances that the settings leave. */
export const writeSampled = (m: WordModel, start: readonly string[], s: Settings, rand: () => number, o: Options) =>
  write(m, start, o, (z) => draw(shape(z, s), rand));

type Hypothesis = { readonly words: readonly string[]; readonly total: number };
/** The `width` best one-word extensions of the hypotheses, by the sum of log-probabilities. */
function extend(m: WordModel, start: readonly string[], alive: readonly Hypothesis[], width: number, penalty: number): (Hypothesis & { parent: number })[] {
  const best: (Hypothesis & { parent: number; id: number })[] = [];
  alive.forEach((h, parent) => {
    const z = scores(m, [...start, ...h.words], penalty);
    for (let id = 0; id < z.length; id++) {
      const total = h.total + z[id]!;
      if (best.length === width && total <= best[width - 1]!.total) continue;
      best.push({ words: h.words, total, parent, id });
      best.sort((a, b) => b.total - a.total);
      if (best.length > width) best.pop();
    }
  });
  return best.map(({ id, ...h }) => ({ ...h, words: [...h.words, m.words[id]!] }));
}

/**
 * Beam search: keep the `width` most likely partial texts, extend each by every word, and keep the best `width` again.
 * With the stop rule, a text that ends with END is set aside as finished, and the search ends once `width` texts have
 * finished. Unfinished texts count only if the length limit cut the search short. Texts are compared by their average
 * log-probability per word, as Hugging Face does by default (`length_penalty` 1), so a text does not win by being short.
 */
export function writeBeam(m: WordModel, start: readonly string[], width: number, o: Options): string[] {
  let alive: Hypothesis[] = [{ words: [], total: 0 }];
  const done: Hypothesis[] = [];
  while (alive.length && done.length < width && alive[0]!.words.length < o.length) {
    const next = extend(m, start, alive, width, o.penalty);
    alive = [];
    for (const h of next) (o.stop && h.words[h.words.length - 1] === END ? done : alive).push(h);
  }
  const all = done.length >= width ? done : [...done, ...alive];
  all.sort((a, b) => b.total / b.words.length - a.total / a.words.length);
  return [...all[0]!.words];
}

/** One kept text in a beam, at one step. `parent` is its place in the step before, or -1 at the first step. */
type BeamNode = { readonly word: string; readonly total: number; readonly parent: number };

/** The kept texts of a beam search at each of `depth` steps, best first. Width 1 is greedy decoding. */
export function beamSteps(m: WordModel, start: readonly string[], width: number, depth: number): BeamNode[][] {
  const steps: BeamNode[][] = [];
  let alive: Hypothesis[] = [{ words: [], total: 0 }];
  for (let d = 0; d < depth; d++) {
    const next = extend(m, start, alive, width, 1);
    steps.push(next.map((h) => ({ word: h.words[h.words.length - 1]!, total: h.total, parent: d === 0 ? -1 : h.parent })));
    alive = next;
  }
  return steps;
}

/** The words of the best text in the last step, traced back through its parents. */
export function bestPath(steps: readonly (readonly BeamNode[])[]): number[] {
  const path: number[] = [];
  let at = 0;
  for (let d = steps.length - 1; d >= 0; d--) {
    path.unshift(at);
    at = steps[d]![at]!.parent;
  }
  return path;
}

/** For each step, which kept texts still have a descendant in the last step. */
export function survivors(steps: readonly (readonly BeamNode[])[]): boolean[][] {
  const alive = steps.map((s) => s.map(() => false));
  if (!steps.length) return alive;
  alive[steps.length - 1] = steps[steps.length - 1]!.map(() => true);
  for (let d = steps.length - 1; d > 0; d--)
    steps[d]!.forEach((n, i) => {
      if (alive[d]![i]) alive[d - 1]![n.parent] = true;
    });
  return alive;
}

/** The model's chance of each word of `words` in turn, after `start` and the words before it. No penalty. */
export const wordChances = (m: WordModel, start: readonly string[], words: readonly string[]) =>
  words.map((w, i) => chanceOf(m, [...start, ...words.slice(0, i)], w));

/** Marks every word that belongs to a run of `n` words that already appeared earlier in the same text. */
export function repeated(words: readonly string[], n = 4): boolean[] {
  const marks = words.map(() => false);
  const seen = new Set<string>();
  for (let i = 0; i + n <= words.length; i++) {
    const run = words.slice(i, i + n).join("\u0001");
    if (seen.has(run)) for (let j = i; j < i + n; j++) marks[j] = true;
    seen.add(run);
  }
  return marks;
}

/** Marks every word that never followed the two words before it in the counts, so that it came from the smoothed tail. */
export const fromTail = (m: WordModel, start: readonly string[], words: readonly string[]) =>
  words.map((w, i) => !followed(m, [...start, ...words.slice(0, i)], w));

/**
 * How a text's repeats end: "stuck" if its last word is still part of a repeated run of four, "escaped" if it repeated
 * and then moved on, "none" if no run of four repeats.
 */
export function loopState(words: readonly string[]): "stuck" | "escaped" | "none" {
  const marks = repeated(words);
  if (!marks.some(Boolean)) return "none";
  return marks[marks.length - 1] ? "stuck" : "escaped";
}
