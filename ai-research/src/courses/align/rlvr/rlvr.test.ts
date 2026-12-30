import { describe, expect, it } from "vitest";
import { LANGS } from "../../../i18n";
import { pretrain } from "../shared/tinyChat";
import { curve, exam, passAtK, RLVR_STEPS, rlvrTrainer, sampleExam, SAMPLES, solved } from "./passk";
import { REPLIES, replyText } from "./replies";
import { outcome, PROGRAM, PROGRAMS, testReward, TESTS } from "./tests";
import { check, lastBoxed, numbers, singleNumber, VERIFIERS, verdict, type VerifierId } from "./verify";

const passes = (v: VerifierId, lang: "en" | "ja") => REPLIES.filter((r) => check(v, replyText(r, lang))).map((r) => r.id);

describe("verifiers", () => {
  it("read numbers, boxes, and single answers", () => {
    expect(numbers("1/2 = 2/4, so \\boxed{\\frac{3}{4}}")).toEqual([0.5, 0.5, 0.75]);
    expect(lastBoxed("\\boxed{1} then \\boxed{\\frac{3}{4}}")).toBe("\\frac{3}{4}");
    expect(singleNumber("0.750")).toBe(0.75);
    expect(singleNumber("1/3 \\text{ or } 3/4")).toBeNull();
  });

  it("give the same rewards in both languages", () => {
    for (const v of VERIFIERS) expect(passes(v, "ja")).toEqual(passes(v, "en"));
  });

  it("each trade false passes against false fails", () => {
    const count = (v: VerifierId) => {
      const vs = REPLIES.map((r) => verdict(check(v, replyText(r, "en")), r.right));
      return { falsePass: vs.filter((x) => x === "falsePass").length, falseFail: vs.filter((x) => x === "falseFail").length };
    };
    expect(passes("exact", "en")).toEqual(["plain"]);
    expect(count("exact")).toEqual({ falsePass: 0, falseFail: 4 });
    expect(count("contains")).toEqual({ falsePass: 2, falseFail: 3 });
    expect(count("last")).toEqual({ falsePass: 2, falseFail: 1 });
    expect(count("boxed")).toEqual({ falsePass: 0, falseFail: 3 });
    expect(passes("boxed", "en")).toEqual(["boxedFrac", "boxedDecimal"]);
  });
});

describe("unit tests", () => {
  it("the two shown tests reward every program, and a sandbox is needed to reward only the right one", () => {
    const rewarded = (set: "shown" | "all", place: "folder" | "sandbox") => PROGRAMS.filter((p) => testReward(p, set, place));
    expect(rewarded("shown", "folder")).toEqual(["sum", "firstThree", "memorized", "noEmpty", "skipTests"]);
    expect(rewarded("all", "folder")).toEqual(["sum", "skipTests"]);
    expect(rewarded("all", "sandbox")).toEqual(["sum"]);
    expect(PROGRAMS.filter((p) => PROGRAM[p].right)).toEqual(["sum"]);
  });

  it("the program with no empty case errors only on the empty list", () => {
    expect(TESTS.map((t) => outcome("noEmpty", t, "sandbox"))).toEqual(["pass", "pass", "error", "pass", "pass", "pass"]);
  });
});

describe("pass@k", () => {
  it("matches the closed form and the edge cases", () => {
    expect(passAtK(10, 0, 3)).toBe(0);
    expect(passAtK(10, 8, 3)).toBe(1);
    expect(passAtK(4, 1, 1)).toBeCloseTo(0.25, 12);
    expect(passAtK(5, 2, 2)).toBeCloseTo(1 - 3 / 10, 12);
  });

  it.each(LANGS)("RL raises pass@1, and every curve rises with k (%s)", (lang) => {
    const base = pretrain(lang);
    const t = rlvrTrainer(base);
    for (let i = 0; i < RLVR_STEPS; i++) t.step();
    const qs = exam(base.world);
    const start = sampleExam(t.run.start!, base.world, qs, SAMPLES, 1);
    const rl = sampleExam(t.run.rl!, base.world, qs, SAMPLES, 2);
    const [a, b] = [curve(start), curve(rl)];
    expect(b[0]![1]).toBeGreaterThan(a[0]![1] + 0.1);
    for (const c of [a, b]) for (let k = 1; k < c.length; k++) expect(c[k]![1]).toBeGreaterThanOrEqual(c[k - 1]![1]);
    expect(a.at(-1)![1]).toBeCloseTo(solved(start).filter(Boolean).length / qs.length, 12);
    expect(t.run.flatGroups).toBeGreaterThan(0);
  }, 60_000);
});
