import { describe, expect, it } from "vitest";
import { BOOK, isWord, join, pieces } from "../shared/corpus";
import { bag, extra, KEY_WORDS, sameBag, SENTENCE, swap } from "./bag";
import { CASES, judge, linkMoves } from "./readings";
import { logSlope, onceOnly, rankWords, readingStops, sampleRanks, zipfConstant } from "./zipf";

const LANGS = ["en", "ja"] as const;

describe("ambiguous sentences", () => {
  it("has one hidden word per language, and each filler picks a different reading", () => {
    for (const c of CASES)
      for (const l of LANGS) {
        expect(c.words[l].filter((w) => w === null), c.id).toHaveLength(1);
        expect(c.fillers[l].map((f) => f.picks)).toEqual([0, 1]);
        for (const r of c.readings) expect(c.words[l].length).toBeGreaterThan(r.to[l]);
      }
  });
  it("leaves the question open while the deciding word is hidden, and flips the answer when it changes", () => {
    const [big, small] = CASES[0]!.fillers.en;
    expect(judge(null, 0)).toBe("open");
    expect(judge(big, 0)).toBe("right");
    expect(judge(small, 0)).toBe("wrong");
  });
  it("moves the link for the pronoun and the phrase, but only the meaning for a word with two senses", () => {
    for (const l of LANGS) expect(CASES.map((c) => linkMoves(c, l))).toEqual([true, true, false]);
  });
});

describe("bag of words", () => {
  it.each(LANGS)("cannot see that the key words traded places (%s)", (l) => {
    const words = SENTENCE[l];
    const other = swap(words.map((_, i) => i), ...KEY_WORDS[l]).map((i) => words[i]!);
    expect(join[l](other)).not.toBe(join[l](words));
    expect(sameBag(bag(words, 1), bag(other, 1))).toBe(true);
    expect(sameBag(bag(words, 3), bag(other, 3))).toBe(false);
    expect(extra(bag(words, 3), bag(other, 3)).length).toBeGreaterThan(0);
  });
  it("needs triples in the English sentence, because every pair is still there", () => {
    const words = SENTENCE.en;
    const other = swap(words.map((_, i) => i), ...KEY_WORDS.en).map((i) => words[i]!);
    expect(sameBag(bag(words, 2), bag(other, 2))).toBe(true);
  });
});

describe("Zipf's law in the two books", () => {
  it.each(LANGS)("puts a function word first and leaves about half of the words seen only once (%s)", (l) => {
    const words = pieces[l](BOOK[l]).filter(isWord);
    const ranked = rankWords(words);
    expect(ranked[0]!.word).toBe({ en: "the", ja: "の" }[l]);
    expect(onceOnly(ranked) / ranked.length).toBeGreaterThan(0.45);
    expect(Math.abs(logSlope(ranked) + 1)).toBeLessThan(0.1);
    for (const r of [5, 10, 20, 50, 100, 200, 500]) {
      const ratio = ranked[r - 1]!.count / (zipfConstant(ranked) / r);
      expect(ratio, `rank ${r}`).toBeGreaterThan(0.6);
      expect(ratio, `rank ${r}`).toBeLessThan(1.6);
    }
    const stops = readingStops(words.length);
    expect(stops.at(-1)).toBe(words.length);
    expect(sampleRanks(ranked.length).at(-1)).toBe(ranked.length);
  });
});
