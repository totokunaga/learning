import { describe, expect, it } from "vitest";
import { cloneModel, nextProbs, pretrain, sampleAnswer } from "../shared/tinyChat";
import { trainPolicy, unsureThings } from "../shared/policy";
import { rng } from "../../../lib/math";
import { curve } from "./bandit";
import { answerView, push } from "./tokens";

describe("REINFORCE on a bandit", () => {
  it("learns the best arm, faster with a baseline", () => {
    const [plain, base] = [curve("plain", 0), curve("baseline", 0)];
    expect(base.best.at(-1)).toBeGreaterThan(0.85);
    expect(plain.best.at(-1)).toBeGreaterThan(0.7);
    expect(base.best[149]).toBeGreaterThan(plain.best[149]!);
    expect(base.spread).toBeLessThan(plain.spread);
  });
  it("is not moved by adding the same number to every reward when it has a baseline", () => {
    const [zero, ten] = [curve("baseline", 0), curve("baseline", 10)];
    ten.best.forEach((p, i) => expect(p).toBeCloseTo(zero.best[i]!, 9));
  });
  it("gets stuck on worse arms without one when every reward is large", () => {
    const ten = curve("plain", 10);
    expect(ten.stuck).toBeGreaterThan(10);
    expect(ten.best.at(-1)).toBeLessThan(0.5);
  });
});

describe("REINFORCE on the tiny chat model", () => {
  for (const lang of ["en", "ja"] as const) {
    const base = pretrain(lang);
    const ref = trainPolicy(base);
    const { world } = base;
    const prompt = world.ask(world.say.question(unsureThings(ref, world, 1)[0]!));
    const answer = sampleAnswer(ref, world, prompt, rng(500)).ids;

    it(`${lang}: starts unsure, so that samples differ`, () => {
      expect(Math.max(...nextProbs(ref, prompt))).toBeLessThan(0.9);
    });
    it(`${lang}: a positive reward makes the sampled answer more likely at every push, and drifts from the reference`, () => {
      const m = cloneModel(ref);
      let last = answerView(m, ref, world, prompt, answer).whole;
      for (let i = 0; i < 5; i++) {
        push(m, ref, prompt, answer, 1, 0);
        const now = answerView(m, ref, world, prompt, answer).whole;
        expect(now).toBeGreaterThan(last);
        last = now;
      }
      expect(answerView(m, ref, world, prompt, answer).drift).toBeGreaterThan(0.01);
      expect(answerView(ref, ref, world, prompt, answer).drift).toBe(0);
    });
    it(`${lang}: a negative reward makes it less likely`, () => {
      const m = cloneModel(ref);
      const before = answerView(m, ref, world, prompt, answer).whole;
      push(m, ref, prompt, answer, -1, 0);
      expect(answerView(m, ref, world, prompt, answer).whole).toBeLessThan(before);
    });
    it(`${lang}: the KL penalty stops the answer from running away`, () => {
      const [free, held] = [cloneModel(ref), cloneModel(ref)];
      for (let i = 0; i < 12; i++) {
        push(free, ref, prompt, answer, 1, 0);
        push(held, ref, prompt, answer, 1, 0.5);
      }
      const [f, h] = [answerView(free, ref, world, prompt, answer), answerView(held, ref, world, prompt, answer)];
      expect(h.ratio).toBeLessThan(2.1);
      expect(h.ratio).toBeLessThan(f.ratio);
      expect(h.drift).toBeLessThan(f.drift);
    });
  }
});
