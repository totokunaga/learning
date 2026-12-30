import { describe, expect, it } from "vitest";
import { LANGS } from "../../../i18n";
import { rng, sum } from "../../../lib/math";
import { BOOK, pieces } from "../../nlp/shared/corpus";
import { chance, countNGrams } from "../../nlp/language-models/ngram";
import { chanceOf, chances, END, followed, isHeldOut, logits, modelFor } from "./lm";
import { heldOutAfter, LONG_STARTS, SHAPE_STARTS, TREE_STARTS, type Pick } from "./scenes";
import { beamSteps, bestPath, fromTail, loopState, repeated, survivors, wordChances, writeBeam, writeGreedy, writeSampled } from "./search";
import { argmax, penalize, PLAIN, shape } from "./warp";

const PICKS: readonly Pick[] = ["a", "b", "c"];
const kept = (cut: readonly unknown[]) => cut.filter((c) => !c).length;
const mean = (v: readonly number[]) => sum(v) / v.length;
const share = (marks: readonly boolean[]) => marks.filter(Boolean).length / marks.length;

describe("the word model", () => {
  it("gives the same chances as the n-gram page's smoothed model, counted on the same text", () => {
    for (const lang of LANGS) {
      const m = modelFor(lang);
      const text = BOOK[lang]
        .split("\n")
        .filter((p) => p.trim())
        .map((p) => [...pieces[lang](p), END])
        .filter((_, i) => !isHeldOut(i))
        .flat();
      const ref = countNGrams(text, 3);
      for (const start of Object.values(SHAPE_STARTS[lang])) {
        const p = chances(m, start);
        for (const w of [m.words[0]!, m.words[argmax(p)]!, END, m.words[m.words.length - 1]!]) {
          expect(p[m.index.get(w)!]).toBeCloseTo(chance(ref, start, w, true), 12);
          expect(chanceOf(m, start, w)).toBeCloseTo(chance(ref, start, w, true), 12);
        }
      }
    }
  });

  it("keeps a little chance for a word it never saw, so the known words add up to just under 1", () => {
    for (const lang of LANGS) {
      const m = modelFor(lang);
      const total = sum(Array.from(chances(m, ["it", "was"])));
      expect(total).toBeLessThan(1);
      expect(total).toBeGreaterThan(0.99);
      expect(chanceOf(m, ["it", "was"], "zzzz")).toBeGreaterThan(0);
    }
  });

  it("has the vocabulary sizes the page quotes, and five-word texts the page counts", () => {
    expect(modelFor("en").words.length).toBe(1748);
    expect(modelFor("ja").words.length).toBe(1079);
    expect(1748 ** 5 / 1e16).toBeCloseTo(1.6, 1);
    expect(1079 ** 5 / 1e15).toBeCloseTo(1.5, 1);
  });

  it("holds out every tenth paragraph", () => {
    expect(modelFor("en").heldOut.length).toBe(29);
    expect(modelFor("ja").heldOut.length).toBe(11);
    for (const lang of LANGS) for (const s of Object.values(LONG_STARTS[lang])) expect(heldOutAfter(modelFor(lang), s).length).toBeGreaterThanOrEqual(40);
  });
});

describe("shaping the next-word chances", () => {
  const m = modelFor("en");
  const z = logits(m, SHAPE_STARTS.en.b);

  it("temperature 1 with no cuts leaves the model's chances as they are", () => {
    const s = shape(z, PLAIN);
    const p = chances(m, SHAPE_STARTS.en.b);
    const total = sum(Array.from(p));
    for (let i = 0; i < p.length; i += 97) expect(s.final[i]).toBeCloseTo(p[i]! / total, 12);
    expect(kept(s.cut)).toBe(m.words.length);
  });

  it("a low temperature sharpens, a high one flattens, and the order never changes", () => {
    const top = argmax(z);
    const cold = shape(z, { ...PLAIN, temperature: 0.5 }).final;
    const hot = shape(z, { ...PLAIN, temperature: 1.5 }).final;
    const plain = shape(z, PLAIN).final;
    expect(cold[top]).toBeGreaterThan(plain[top]!);
    expect(hot[top]).toBeLessThan(plain[top]!);
    expect(argmax(cold)).toBe(top);
    expect(argmax(hot)).toBe(top);
  });

  it("temperature 0 is greedy decoding", () => {
    const s = shape(z, { ...PLAIN, temperature: 0 });
    expect(s.final[argmax(z)]).toBe(1);
    expect(kept(s.cut)).toBe(1);
  });

  it("top-k keeps exactly k words", () => {
    for (const k of [1, 5, 10]) expect(kept(shape(z, { ...PLAIN, topK: k }).cut)).toBe(k);
  });

  it("top-p keeps the smallest set of top words that reaches p", () => {
    const s = shape(z, { ...PLAIN, topP: 0.9 });
    const p = shape(z, PLAIN).final;
    const inSet = Array.from(p).filter((_, i) => !s.cut[i]);
    expect(sum(inSet)).toBeGreaterThanOrEqual(0.9);
    expect(sum(inSet) - Math.min(...inSet)).toBeLessThan(0.9);
  });

  it("min-p keeps the words with at least min-p times the top word's chance", () => {
    const s = shape(z, { ...PLAIN, minP: 0.1 });
    const p = shape(z, PLAIN).final;
    const floor = 0.1 * Math.max(...p);
    p.forEach((x, i) => expect(!s.cut[i]).toBe(x >= floor));
  });

  it("top-p takes few words where the model is sure and many where it is not, while top-k takes 10 everywhere", () => {
    for (const lang of LANGS) {
      const sure = shape(logits(modelFor(lang), SHAPE_STARTS[lang].a), { ...PLAIN, topP: 0.9 });
      const unsure = shape(logits(modelFor(lang), SHAPE_STARTS[lang].c), { ...PLAIN, topP: 0.9 });
      expect(kept(unsure.cut)).toBeGreaterThan(3 * kept(sure.cut));
      expect(Math.max(...sure.final)).toBeGreaterThan(0.5);
      expect(Math.max(...unsure.final)).toBeLessThan(0.15);
    }
  });

  it("at temperature 1, a tenth or more of the chance goes to words that never followed the two words before", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = SHAPE_STARTS[lang][p];
        const final = shape(logits(m, start), PLAIN).final;
        const tail = sum(m.words.map((w, i) => (followed(m, start, w) ? 0 : final[i]!)));
        expect(tail).toBeGreaterThan(0.09);
      }
  });

  it("the repetition penalty multiplies negative logits and divides positive ones", () => {
    const out = penalize(Float64Array.from([-2, 3, -1]), [0, 1, 1], 1.2);
    expect(Array.from(out)).toEqual([-2.4, 2.5, -1]);
  });
});

describe("searching for a likely text", () => {
  it("a wider beam finds a five-word text at least as likely as greedy's, and the widest one beats it", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const total = (w: number) => {
          const steps = beamSteps(m, TREE_STARTS[lang][p], w, 5);
          return steps[4]![bestPath(steps)[4]!]!.total;
        };
        expect(total(2)).toBeGreaterThanOrEqual(total(1) - 1e-9);
        expect(total(4)).toBeGreaterThanOrEqual(total(2) - 1e-9);
        expect(total(4)).toBeGreaterThan(total(1) + 0.5);
      }
  });

  it("width 1 is greedy decoding", () => {
    const m = modelFor("en");
    const steps = beamSteps(m, TREE_STARTS.en.a, 1, 5);
    expect(steps.map((s) => s[0]!.word)).toEqual(writeGreedy(m, TREE_STARTS.en.a, { length: 5, penalty: 1, stop: false }));
  });

  it("in some contexts the best text starts with a word greedy would not pick", () => {
    const differs = (lang: "en" | "ja", p: Pick) => {
      const m = modelFor(lang);
      const steps = beamSteps(m, TREE_STARTS[lang][p], 4, 5);
      return steps[0]![bestPath(steps)[0]!]!.word !== beamSteps(m, TREE_STARTS[lang][p], 1, 1)[0]![0]!.word;
    };
    expect(differs("en", "a")).toBe(true);
    expect(differs("ja", "a")).toBe(true);
  });

  it("marks the kept texts that lead to the last step", () => {
    const steps = beamSteps(modelFor("ja"), TREE_STARTS.ja.a, 4, 5);
    const alive = survivors(steps);
    expect(alive[4]!.every(Boolean)).toBe(true);
    bestPath(steps).forEach((i, d) => expect(alive[d]![i]).toBe(true));
  });
});

describe("long texts", () => {
  const o = { length: 40, penalty: 1, stop: false };

  it("greedy decoding falls into a loop, and the penalty breaks most of it", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = LONG_STARTS[lang][p];
        const plain = share(repeated(writeGreedy(m, start, o)));
        const penalized = share(repeated(writeGreedy(m, start, { ...o, penalty: 1.2 })));
        expect(plain).toBeGreaterThan(0.3);
        expect(penalized).toBeLessThan(plain);
      }
  });

  it("per word, beam search's text is the most likely and the real paragraph is the least likely", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = LONG_STARTS[lang][p];
        const avg = (words: readonly string[]) => mean(wordChances(m, start, words));
        const beam = avg(writeBeam(m, start, 4, o));
        const greedy = avg(writeGreedy(m, start, o));
        const sampled = mean([1, 2, 3, 4, 5].map((seed) => avg(writeSampled(m, start, { ...PLAIN, topP: 0.9 }, rng(seed), o))));
        const real = avg(heldOutAfter(m, start).slice(0, 40));
        expect(beam).toBeGreaterThan(Math.max(greedy, sampled));
        expect(Math.min(greedy, sampled)).toBeGreaterThan(2 * real);
      }
  });

  it("the real paragraphs repeat no run of four words", () => {
    for (const lang of LANGS) for (const p of PICKS) expect(share(repeated(heldOutAfter(modelFor(lang), LONG_STARTS[lang][p]).slice(0, 40)))).toBe(0);
  });

  it("with the stop rule, a text ends at the end token or at the length limit", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = LONG_STARTS[lang][p];
        for (const text of [writeBeam(m, start, 4, { ...o, stop: true }), writeGreedy(m, start, { ...o, stop: true })]) {
          expect(text.slice(0, -1)).not.toContain(END);
          expect(text[text.length - 1] === END || text.length === 40).toBe(true);
        }
      }
  });

  it("a greedy loop can keep the end token from ever coming, so only the length limit stops it", () => {
    const m = modelFor("ja");
    const text = writeGreedy(m, LONG_STARTS.ja.a, { ...o, stop: true });
    expect(text).toHaveLength(40);
    expect(text).not.toContain(END);
    expect(share(repeated(text))).toBeGreaterThan(0.5);
  });

  it("greedy decoding is still looping at its last word without the penalty, and is not with it", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = LONG_STARTS[lang][p];
        expect(loopState(writeGreedy(m, start, o))).toBe("stuck");
        expect(loopState(writeGreedy(m, start, { ...o, penalty: 1.2 }))).not.toBe("stuck");
      }
    expect(loopState(writeGreedy(modelFor("en"), LONG_STARTS.en.a, { ...o, penalty: 1.2 }))).toBe("escaped");
    expect(loopState(["a", "b", "c", "d", "e"])).toBe("none");
  });

  it("sampling with top-p 0.9 still draws some words from the tail", () => {
    for (const lang of LANGS)
      for (const p of PICKS) {
        const m = modelFor(lang);
        const start = LONG_STARTS[lang][p];
        const text = writeSampled(m, start, { ...PLAIN, topP: 0.9 }, rng(1), o);
        expect(fromTail(m, start, text).some(Boolean)).toBe(true);
      }
  });

  it("with the stop rule, beam search can write the same text as greedy decoding", () => {
    const m = modelFor("en");
    const stop = { ...o, stop: true };
    expect(writeBeam(m, LONG_STARTS.en.a, 4, stop)).toEqual(writeGreedy(m, LONG_STARTS.en.a, stop));
  });

  it("marks every word of a repeated run of four", () => {
    expect(repeated(["a", "b", "c", "d", "a", "b", "c", "d", "e"])).toEqual([false, false, false, false, true, true, true, true, false]);
  });
});
