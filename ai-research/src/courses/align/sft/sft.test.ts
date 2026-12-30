import { describe, expect, it } from "vitest";
import { pretrain } from "../shared/tinyChat";
import { buildWorld, END } from "../shared/world";
import { CHAT, grade, lossMask, render } from "./template";
import { PROBE, SLOPPY, sftRun, STEPS } from "./tune";

describe("chat templates", () => {
  it("ends every message with the template's end token", () => {
    for (const [template, end] of [["chatml", "<|im_end|>"], ["llama3", "<|eot_id|>"]] as const) {
      const pieces = render(template, CHAT, "en");
      expect(pieces.filter((p) => p.text === end)).toHaveLength(CHAT.length);
    }
  });
  it("puts only the assistant's words and the token after each answer in the loss", () => {
    const pieces = render("chatml", CHAT, "ja");
    const mask = lossMask(pieces, "answers");
    const kept = pieces.filter((_, i) => mask[i]).map((p) => p.text);
    expect(kept).toEqual(["パリ", "です", "。", "<|im_end|>", "東京", "です", "。", "<|im_end|>"]);
    expect(lossMask(pieces, "all").filter(Boolean)).toHaveLength(pieces.length - 1);
  });
  it("grades a guess against the mask", () => {
    const mask = [false, true, true, false];
    expect(grade(mask, new Set([1, 3]))).toEqual({ hit: 1, wrong: 1, missed: 1, total: 2 });
  });
});

describe("fine-tuning the tiny model", () => {
  for (const lang of ["en", "ja"] as const) {
    const base = pretrain(lang);
    const { world } = base;
    const end = (data: "careful" | "sloppy") => {
      const r = sftRun(base, data);
      for (let i = 0; i < STEPS; i++) r.step();
      return r.frames;
    };
    const careful = end("careful");
    const first = careful[0]!;
    const last = careful.at(-1)!;

    it(`${lang}: has 82 lines of web text`, () => {
      expect(buildWorld(lang).web).toHaveLength(82);
    });
    it(`${lang}: starts as a base model that does not answer and stop`, () => {
      expect(first.answers.tuned).not.toContain(END);
      expect(first.answers.tuned[0]).not.toBe(world.colors[PROBE.tuned]![1]);
      expect(first.sound).toBeGreaterThan(0.95);
    });
    it(`${lang}: learns the format, and the right color for a thing no chat asked about`, () => {
      expect(last.answers.tuned).toEqual([...world.say.answer(world.colors[PROBE.tuned]![1]), END]);
      expect(last.answers.held[0]).toBe(world.colors[PROBE.held]![1]);
      expect(last.train).toBeLessThan(0.05);
    });
    it(`${lang}: answers the animal question with a color, and forgets part of the web text`, () => {
      expect(world.colors.map((c) => c[1])).toContain(last.answers.sound[0]);
      expect(last.sound).toBeLessThan(first.sound - 0.2);
      expect(last.web).toBeGreaterThan(first.web * 2);
    });
    it(`${lang}: copies the mistakes of sloppy data`, () => {
      const sloppy = end("sloppy").at(-1)!;
      expect(sloppy.answers.tuned[0]).toBe(world.colors[SLOPPY[PROBE.tuned]!]![1]);
    });
  }
});
