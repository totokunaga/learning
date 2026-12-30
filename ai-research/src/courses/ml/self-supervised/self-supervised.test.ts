import { describe, expect, it } from "vitest";
import { mean, range, rng } from "../../../lib/math";
import { START, contrast, neighbors, oneOfEach, sampleBatch, score, trainContrast } from "./contrast";
import { NEW_SENTENCE, TEXT, guess, hideable, leaders, visible, vocabulary, type Mode } from "./hide";

describe("hiding words", () => {
  const chance = (lang: "en" | "ja", sentences: number, word: string, mode: Mode) => {
    const text = TEXT[lang];
    const s = NEW_SENTENCE[lang];
    return guess(vocabulary(text), text.slice(0, sentences), s, s.indexOf(word), mode).find((g) => g.word === word)!.p;
  };
  it("makes one example per word, except that nothing comes before the first word", () => {
    expect(hideable(["a", "b", "c"], "masked")).toEqual([0, 1, 2]);
    expect(hideable(["a", "b", "c"], "next")).toEqual([1, 2]);
  });
  it("shows only the left side when predicting the next word", () => {
    expect(visible(["a", "b", "c"], 1, "next")).toEqual(["a", null]);
    expect(visible(["a", "b", "c"], 1, "masked")).toEqual(["a", null, "c"]);
  });
  it("reports a tie when two words have the same counts around the hidden one", () => {
    const s = NEW_SENTENCE.en;
    const top = leaders(guess(vocabulary(TEXT.en), TEXT.en.slice(0, 16), s, s.indexOf("kitchen"), "next"));
    expect(top.map((g) => g.word).sort()).toEqual(["garden", "kitchen"]);
  });
  it("tests on a sentence the model has not read", () => {
    for (const lang of ["en", "ja"] as const) expect(TEXT[lang].map((s) => s.join(" "))).not.toContain(NEW_SENTENCE[lang].join(" "));
  });
  it("knows nothing before reading and guesses well after", () => {
    expect(chance("en", 0, "milk", "masked")).toBeCloseTo(1 / vocabulary(TEXT.en).length);
    expect(chance("en", 24, "milk", "masked")).toBeGreaterThan(0.9);
    expect(chance("ja", 24, "牛乳", "masked")).toBeGreaterThan(0.7);
  });
  it("guesses better when it can see both sides", () => {
    expect(chance("en", 24, "drinks", "masked")).toBeGreaterThan(chance("en", 24, "drinks", "next") + 0.3);
    expect(chance("ja", 24, "牛乳", "masked")).toBeGreaterThan(chance("ja", 24, "牛乳", "next") + 0.3);
  });
});

describe("contrastive learning", () => {
  it("computes a gradient that matches small nudges of the weights", () => {
    const batch = sampleBatch("light", rng(1));
    const { grad } = contrast(START, batch);
    for (const [d, k] of [[0, 3], [1, 24], [0, 48]] as const) {
      const nudged = (by: number) => contrast(START.map((row, i) => row.map((v, j) => (i === d && j === k ? v + by : v))), batch).loss;
      expect(grad[d]![k]!).toBeCloseTo((nudged(1e-4) - nudged(-1e-4)) / 2e-4, 4);
    }
  });
  const trained = { light: trainContrast("light").at(-1)!, shape: trainContrast("shape").at(-1)! };
  it("sorts by whatever the two pictures of a pair share", () => {
    expect(neighbors(START).shape).toBeLessThan(15);
    expect(neighbors(trained.light.w).shape).toBe(20);
    expect(neighbors(trained.shape.w)).toEqual({ shape: 0, light: 20 });
  });
  it("needs one label per shape with the right representation, and hurts with the wrong one", () => {
    const rand = rng(3);
    const picks = range(200).map(() => oneOfEach(rand));
    const right = (by: "pixels" | "representation", w: typeof START) => mean(picks.map((p) => score(p, by, w)));
    expect(right("representation", trained.light.w)).toBe(12);
    expect(right("pixels", START)).toBeLessThan(8);
    expect(right("representation", trained.shape.w)).toBeLessThan(right("pixels", START));
  });
});
