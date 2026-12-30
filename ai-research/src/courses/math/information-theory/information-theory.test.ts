import { describe, expect, it } from "vitest";
import { sum } from "../../../lib/math";
import { crossEntropy, FIRST_GUESS, kl, TRUTH } from "./gap";
import { chance, guesses, perplexity, read, train, type Reach } from "./letters";
import { averageQuestions, bestPlan, entropy, layout, PRESETS, questionsFor, surprise, verdict, withShare } from "./questions";
import { SAMPLES, STORY } from "./story";

describe("surprise and entropy", () => {
  it("adds one bit for each halving", () => {
    expect([1, 0.5, 0.25, 0.125].map(surprise)).toEqual([0, 1, 2, 3]);
  });
  it("is highest when all outcomes are equally likely", () => {
    expect(entropy(PRESETS.equal)).toBe(2);
    expect(entropy(PRESETS.halving)).toBe(1.75);
    expect(entropy(PRESETS.sure)).toBeLessThan(0.5);
  });
});

describe("the best questions", () => {
  it("needs 1, 2, 3, and 3 questions when the chances halve, which equals the surprise", () => {
    const plan = bestPlan(PRESETS.halving);
    expect([0, 1, 2, 3].map((i) => questionsFor(plan, i))).toEqual([1, 2, 3, 3]);
    expect(averageQuestions(plan, PRESETS.halving)).toBe(entropy(PRESETS.halving));
  });
  it("splits into two pairs when all are equal", () => {
    const plan = bestPlan(PRESETS.equal);
    expect([0, 1, 2, 3].map((i) => questionsFor(plan, i))).toEqual([2, 2, 2, 2]);
  });
  it("never beats the entropy, and stays within one question of it", () => {
    for (const p of [[0.4, 0.3, 0.2, 0.1], [0.7, 0.1, 0.1, 0.1], [0.94, 0.02, 0.02, 0.02], [0.3, 0.3, 0.3, 0.1]]) {
      const avg = averageQuestions(bestPlan(p), p);
      expect(avg).toBeGreaterThanOrEqual(entropy(p) - 1e-9);
      expect(avg).toBeLessThan(entropy(p) + 1);
    }
  });
  it("tells equal chances apart from unequal ones that still take 2 questions each", () => {
    const say = (p: readonly number[]) => verdict(p, bestPlan(p));
    expect(say(PRESETS.equal)).toBe("equal");
    expect(say([0.3, 0.3, 0.2, 0.2])).toBe("even");
    expect(say([0.3, 0.2, 0.25, 0.25])).toBe("even");
    expect(say(PRESETS.halving)).toBe("uneven");
    expect(say(PRESETS.sure)).toBe("nearly-sure");
    expect(say([0.5, 0.48, 0.01, 0.01])).toBe("uneven");
  });
  it("draws each outcome once, at its own place", () => {
    const leaves = layout(bestPlan(PRESETS.halving)).filter((s) => !s.plan.fork);
    expect(leaves).toHaveLength(4);
    expect(new Set(leaves.map((s) => s.x)).size).toBe(4);
  });
});

describe("dragging a column", () => {
  it("keeps the total at 1 and every share above the floor", () => {
    let p: readonly number[] = PRESETS.halving;
    for (const [i, v] of [[0, 1.4], [1, 0.6], [0, -3], [3, 0.5], [2, 0.97]] as const) {
      p = withShare(p, i, v);
      expect(sum(p)).toBeCloseTo(1, 9);
      for (const q of p) expect(q).toBeGreaterThanOrEqual(0.01 - 1e-9);
    }
    expect(p[2]).toBeCloseTo(0.97);
  });
});

describe("cross-entropy", () => {
  it("equals the entropy only for a perfect prediction", () => {
    expect(crossEntropy(TRUTH, TRUTH)).toBeCloseTo(entropy(TRUTH));
    expect(kl(TRUTH, TRUTH)).toBeCloseTo(0);
    expect(kl(TRUTH, FIRST_GUESS)).toBeGreaterThan(0.5);
  });
  it("depends on which distribution is the truth", () => expect(kl([0.9, 0.1], [0.5, 0.5])).not.toBeCloseTo(kl([0.5, 0.5], [0.9, 0.1]), 2));
});

describe.each(["en", "ja"] as const)("letter model, %s", (lang) => {
  const m = train(STORY[lang]);
  const loss = (text: string, reach: Reach) => read(m, text, reach).at(-1)!.average;
  it("gives probabilities that add up to 1", () => {
    for (const seen of ["", [...STORY[lang]][0]!, [...STORY[lang]].slice(3, 6).join("")]) expect(sum(m.alphabet.map((c) => chance(m, seen, c)))).toBeCloseTo(1);
  });
  it("is less surprised when it can see more letters", () => {
    const by = ([0, 1, 2, 3] as const).map((k) => loss(SAMPLES.similar[lang], k));
    for (const i of [1, 2, 3]) expect(by[i]!).toBeLessThan(by[i - 1]!);
    expect(perplexity(by[3]!)).toBeLessThan(perplexity(by[0]!) / 2);
  });
  it("is far more surprised by the same letters in a random order", () => {
    expect([...SAMPLES.scrambled[lang]].sort()).toEqual([...SAMPLES.similar[lang]].sort());
    expect(loss(SAMPLES.scrambled[lang], 3)).toBeGreaterThan(loss(SAMPLES.similar[lang], 3) + 2);
  });
  it("has not seen the test sentence", () => expect(STORY[lang]).not.toContain(SAMPLES.similar[lang]));
  it("lists the likeliest letters first", () => {
    const g = guesses(m, "");
    expect(g[0]!.p).toBeGreaterThan(g[1]!.p - 1e-12);
  });
});
