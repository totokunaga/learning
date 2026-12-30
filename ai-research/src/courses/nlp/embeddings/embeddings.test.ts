import { describe, expect, it } from "vitest";
import { spread } from "../shared/spread";
import { ALL_JOBS, direction, guessable, leanOf, PAIRS, without } from "./lean";
import { GROUPS, NEW_WORD, NOUNS, sentences, type Life } from "./sentences";
import { cosine, dropCommon, nearest, trainSkipGram } from "./skipgram";
import { analogy, closest, vec, WORDS } from "./vectors";

const LANGS = ["en", "ja"] as const;
const train = (life: Life, lang: "en" | "ja") => trainSkipGram(dropCommon(sentences(life, lang))).at(-1)!;

describe("skip-gram on the toy sentences", () => {
  const all = (l: "en" | "ja") => GROUPS.flatMap((g) => [...NOUNS[g][l]]);
  it.each(LANGS)("puts every noun next to one from its own group, without being told the groups (%s)", (l) => {
    const e = train("none", l);
    for (const g of GROUPS) for (const w of NOUNS[g][l]) expect(NOUNS[g][l], w).toContain(nearest(e, w, all(l))[0]!.word);
  });
  it.each(LANGS)("moves the invented word to the group whose sentences it appears in (%s)", (l) => {
    for (const g of GROUPS) expect(NOUNS[g][l], g).toContain(nearest(train(g, l), NEW_WORD[l], all(l))[0]!.word);
  });
  it("starts from random places", () => {
    const first = trainSkipGram(dropCommon(sentences("none", "en")))[0]!;
    const right = GROUPS.flatMap((g) => NOUNS[g].en.map((w) => NOUNS[g].en.includes(nearest(first, w, all("en"))[0]!.word))).filter(Boolean).length;
    expect(right).toBeLessThan(9);
  });
});

describe("real GloVe vectors", () => {
  it("has about 2,000 words, each of length 1", () => {
    expect(WORDS.length).toBeGreaterThan(2000);
    expect(cosine(vec("dog"), vec("dog"))).toBeCloseTo(1);
  });
  it("answers king - man + woman with king, and with queen only when the question's words are left out", () => {
    const r = analogy("man", "king", "woman");
    expect(closest(r, 2).map((x) => x.word)).toEqual(["king", "queen"]);
    expect(closest(r, 1, ["man", "king", "woman"])[0]!.word).toBe("queen");
  });
  it("gets some analogies right and some wrong, as the page says", () => {
    const ask = (a: string, b: string, c: string) => closest(analogy(a, b, c), 1, [a, b, c])[0]!.word;
    expect(ask("france", "paris", "japan")).toBe("tokyo");
    expect(ask("walk", "walked", "swim")).toBe("swam");
    expect(ask("germany", "berlin", "spain")).toBe("rome");
    expect(ask("big", "bigger", "small")).toBe("larger");
    expect(ask("man", "doctor", "woman")).toBe("nurse");
  });
  it("knows only the company called apple, because each word has one vector", () => {
    const near = closest(vec("apple"), 4, ["apple"]).map((x) => x.word);
    expect(near).toContain("microsoft");
    expect(near).not.toContain("banana");
  });
  it("leans nurse toward she and captain toward he, for all three pairs", () => {
    for (const p of Object.values(PAIRS)) {
      expect(leanOf(vec("nurse"), direction(p))).toBeGreaterThan(0.2);
      expect(leanOf(vec("captain"), direction(p))).toBeLessThan(-0.2);
    }
  });
  it("still shows the pattern in the neighbors after the direction is removed", () => {
    const d = direction(PAIRS.pronoun);
    for (const j of ALL_JOBS) expect(Math.abs(leanOf(without(vec(j), d), d))).toBeLessThan(1e-9);
    expect(ALL_JOBS).toHaveLength(42);
    expect(guessable(d, false)).toBe(38);
    expect(guessable(d, true)).toBe(31);
  });
});

it("spreads labels until none overlap", () => {
  const boxes = Array.from({ length: 12 }, (_, i) => ({ x: 100 + (i % 3), y: 100, w: 50, h: 18 }));
  const at = spread(boxes, { left: 0, right: 300, top: 0, bottom: 300 });
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) expect(Math.abs(at[i]!.x - at[j]!.x) >= 49 || Math.abs(at[i]!.y - at[j]!.y) >= 17).toBe(true);
});
