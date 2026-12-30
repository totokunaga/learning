import { describe, expect, it } from "vitest";
import { range, rng, softmax } from "../../../lib/math";
import { BOOK, pieces } from "../shared/corpus";
import { chance, copiedRuns, countNGrams, follow, onlyOneChoice, perplexityOf, write } from "./ngram";
import { create, logitsAfter, lossAndGradient, trainNeural } from "./neural";
import { allScenes, isHeldOut, NEW_PAIR, placeInWindow, placesGuessed, trainingSentences } from "./places";

const LANGS = ["en", "ja"] as const;

describe("counting", () => {
  const toy = "a b a c a b".split(" ");
  it("turns counts into probabilities", () => {
    expect(follow(countNGrams(toy, 2), ["a"])).toEqual([
      { word: "b", count: 2, p: 2 / 3 },
      { word: "c", count: 1, p: 1 / 3 },
    ]);
    expect(follow(countNGrams(toy, 2), ["z"])).toEqual([]);
  });
  it("gives an unseen word 0 without smoothing, and more than 0 with it", () => {
    const m = countNGrams(toy, 2);
    expect(chance(m, ["b"], "c", false)).toBe(0);
    expect(chance(m, ["b"], "c", true)).toBeGreaterThan(0);
    const all = ["a", "b", "c", "something new"].reduce((s, w) => s + chance(m, ["b"], w, true), 0);
    expect(all).toBeCloseTo(1);
  });
  it.each(LANGS)("writes text that is copied more the larger n is (%s)", (l) => {
    const book = pieces[l](BOOK[l]);
    const share = (n: number) => {
      const runs = range(4).flatMap((s) => copiedRuns(write(countNGrams(book, n), [l === "en" ? "alice" : "杜子春"], 60, rng(s)), book));
      return runs.filter((r) => r >= 8).length / runs.length;
    };
    expect(share(2)).toBeLessThan(0.1);
    expect(share(5)).toBeGreaterThan(0.9);
    expect(onlyOneChoice(countNGrams(book, 3))).toBeGreaterThan(0.75);
    expect(onlyOneChoice(countNGrams(book, 4))).toBeGreaterThan(0.9);
  });
  it.each(LANGS)("does best on new pages with n = 2, while the pages it read keep getting easier (%s)", (l) => {
    const all = pieces[l](BOOK[l]);
    const cut = Math.floor(all.length * 0.85);
    const [old, fresh] = [all.slice(0, cut), all.slice(cut)];
    const full = countNGrams(old, 6);
    const scores = range(6).map((i) => ({ n: i + 1, old: perplexityOf({ ...full, order: i + 1 }, old, true), fresh: perplexityOf({ ...full, order: i + 1 }, fresh, true) }));
    expect(scores.reduce((a, b) => (b.fresh < a.fresh ? b : a)).n).toBe(2);
    scores.slice(1).forEach((s, i) => expect(s.old).toBeLessThan(scores[i]!.old));
    expect(perplexityOf({ ...full, order: 2 }, fresh, false)).toBe(Infinity);
  });
});

describe("the neural language model", () => {
  it("has a gradient that matches small steps in every weight", () => {
    const m = create(["a", "b", "c"], { window: 2, size: 3, hidden: 4, seed: 5 });
    const zeros = { E: new Float64Array(m.params.E.length), W1: new Float64Array(m.params.W1.length), b1: new Float64Array(4), W2: new Float64Array(m.params.W2.length), b2: new Float64Array(4) };
    lossAndGradient(m, [1, 2], 3, zeros);
    for (const k of ["E", "W1", "b1", "W2", "b2"] as const)
      m.params[k].forEach((w, i) => {
        const e = 1e-5;
        m.params[k][i] = w + e;
        const up = lossAndGradient(m, [1, 2], 3);
        m.params[k][i] = w - e;
        const down = lossAndGradient(m, [1, 2], 3);
        m.params[k][i] = w;
        expect(zeros[k][i]).toBeCloseTo((up - down) / (2 * e), 6);
      });
  });
  it.each(LANGS)("never trains on the pair in the hint, and leaves the table with nothing to say (%s)", (l) => {
    const data = trainingSentences(l);
    expect(data).toHaveLength(180);
    expect(allScenes(l).filter(isHeldOut).some((s) => NEW_PAIR[l].every((w, i) => s.words[i] === w))).toBe(true);
    expect(data.some((s) => NEW_PAIR[l].every((w, i) => s[i] === w))).toBe(false);
  });
  it.each(LANGS)("still names a kitchen thing for that pair, if the kitchen is inside the window (%s)", (l) => {
    const history = l === "en" ? [...NEW_PAIR.en, "sees", "the"] : [...NEW_PAIR.ja];
    const things = l === "en" ? ["bread", "soup", "rice"] : ["パン", "スープ", "ごはん"];
    const share = (window: number) => {
      const m = trainNeural(trainingSentences(l), { window, size: 6, hidden: 16, seed: 1 }, 12);
      const p = softmax(logitsAfter(m, history));
      return things.reduce((s, w) => s + p[m.index.get(w)!]!, 0);
    };
    expect(share(6)).toBeGreaterThan(0.85);
    expect(share(2)).toBeLessThan(0.55);
  });
  it.each(LANGS)("says the place is hidden only when it has left the window and the guess is about things (%s)", (l) => {
    const guess = (window: number, history: readonly string[]) => {
      const m = trainNeural(trainingSentences(l), { window, size: 6, hidden: 16, seed: 1 }, 12);
      const p = softmax(logitsAfter(m, history));
      return placesGuessed(l, history, window, m.words.map((word, i) => ({ word, p: p[i]! })));
    };
    const beforeThing = l === "en" ? [...NEW_PAIR.en, "sees", "the"] : [...NEW_PAIR.ja];
    const beforeVerb = l === "en" ? [...NEW_PAIR.en] : [...NEW_PAIR.ja, "スープ", "を"];
    expect(placeInWindow(l, beforeThing, 6)).toBe(true);
    expect(guess(6, beforeThing)).toBe(0);
    expect(guess(2, beforeThing)).toBeGreaterThanOrEqual(2);
    // The next word is a verb, which does not depend on the place.
    expect(guess(1, beforeVerb)).toBe(0);
  });
});
