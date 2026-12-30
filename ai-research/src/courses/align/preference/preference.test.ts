import { describe, expect, it } from "vitest";
import { cloneModel, pretrain } from "../shared/tinyChat";
import { trainPolicy, unsureThings } from "../shared/policy";
import { END } from "../shared/world";
import { dpoCurve, dpoState, dpoStep } from "./dpo";
import { advantages, chanceRight, grpoStep, sampleGroup } from "./grpo";
import { gpus, memory, total } from "./methods";

describe("what each method keeps in memory", () => {
  it("counts 16 bytes per trained parameter and 2 per frozen one", () => {
    expect(total(memory("ppo", 7))).toBe(7 * (16 + 2 + 2 + 16));
    expect(total(memory("dpo", 7))).toBe(7 * (16 + 2));
    expect(total(memory("grpo", 7))).toBe(7 * (16 + 2 + 2));
    expect(total(memory("grpo", 7, true))).toBe(total(memory("dpo", 7)));
    expect(gpus(total(memory("ppo", 7)))).toBe(4);
  });
});

describe("GRPO advantages", () => {
  it("are centered and scaled within the group, and all zero when every reward is the same", () => {
    const a = advantages([1, 0, 0, 1]);
    expect(a).toEqual([1, -1, -1, 1]);
    expect(advantages([1, 1, 1, 1])).toEqual([0, 0, 0, 0]);
  });
});

describe("preference tuning on the tiny chat model", () => {
  for (const lang of ["en", "ja"] as const) {
    const base = pretrain(lang);
    const ref = trainPolicy(base);
    const { world } = base;
    const thing = unsureThings(ref, world, 1)[0]!;
    const color = world.colors.find(([t]) => t === thing)![1];
    const wrong = world.colors.find(([, c]) => c !== color)![1];
    const prompt = world.ask(world.say.question(thing));
    const answer = (c: string) => [...world.say.answer(c), END].map(world.id);

    it(`${lang}: DPO starts at log 2 and widens the margin at every step`, () => {
      const m = cloneModel(ref);
      const first = dpoState(m, ref, prompt, answer(color), answer(wrong), 0.5);
      expect(first.loss).toBeCloseTo(Math.log(2), 9);
      let margin = first.margin;
      for (let i = 0; i < 6; i++) {
        dpoStep(m, ref, prompt, answer(color), answer(wrong), 0.5);
        const s = dpoState(m, ref, prompt, answer(color), answer(wrong), 0.5);
        expect(s.margin).toBeGreaterThan(margin);
        margin = s.margin;
      }
      const end = dpoState(m, ref, prompt, answer(color), answer(wrong), 0.5);
      expect(end.loss).toBeLessThan(first.loss);
      expect(end.dl).toBeLessThan(0);
      expect(end.loss).toBeCloseTo(dpoCurve(end.margin, 0.5), 9);
    });

    it(`${lang}: GRPO groups raise the chance of the right color`, () => {
      const m = cloneModel(ref);
      const start = chanceRight(m, world, thing);
      for (let k = 0; k < 8; k++) grpoStep(m, world, thing, sampleGroup(m, world, thing, 8, 100 + k));
      expect(chanceRight(m, world, thing)).toBeGreaterThan(start + 0.2);
    });

    it(`${lang}: a group with one reward for every answer changes nothing`, () => {
      const m = cloneModel(ref);
      const before = chanceRight(m, world, thing);
      const group = sampleGroup(m, world, thing, 4, 1).map((a) => ({ ...a, reward: 1, advantage: 0 }));
      grpoStep(m, world, thing, group);
      expect(chanceRight(m, world, thing)).toBe(before);
    });
  }
});
