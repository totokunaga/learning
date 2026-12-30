import { describe, expect, it } from "vitest";
import { merge, modelSize, pretrain } from "../shared/tinyChat";
import { END } from "../shared/world";
import { adapterRuns, answerOf, baseUntouched, fullRun, mergeGap, probeAnswers, probeQuestions, RANKS, randomLike, STEPS, TOTAL_STEPS, trainedNumbers, updateOf, withAdapter } from "./adapters";
import { fullCount, loraCount, lowRank, svd, type Mat } from "./lowRank";

const rankOne = (u: readonly number[], v: readonly number[]): Mat => u.map((a) => v.map((b) => a * b));
const add = (x: Mat, y: Mat): Mat => x.map((row, i) => row.map((a, j) => a + y[i]![j]!));

describe("low-rank copies", () => {
  it("finds the singular values of a matrix built from two rank-one pieces", () => {
    const m = add(rankOne([1, 0, 0], [3, 0, 0, 0]), rankOne([0, 1, 0], [0, 1, 0, 0]));
    expect(svd(m).sigma.map((s) => Number(s.toFixed(6)))).toEqual([3, 1, 0]);
  });
  it("rebuilds a rank-2 matrix exactly from rank 2, and keeps most of it at rank 1", () => {
    const m = add(rankOne([1, 2, -1], [2, 0, 1, 1]), rankOne([0.5, -1, 1], [0, 1, -1, 0.5]));
    const two = lowRank(m, 2);
    two.product.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(m[i]![j]!, 9)));
    expect(two.kept).toBeCloseTo(1, 9);
    expect(two.B[0]).toHaveLength(2);
    expect(two.A).toHaveLength(2);
    expect(lowRank(m, 1).kept).toBeGreaterThan(0.5);
    expect(lowRank(m, 1).kept).toBeLessThan(1);
  });
  it("counts the numbers of a 4,096 × 4,096 update at rank 8", () => {
    expect(fullCount(4096, 4096)).toBe(16_777_216);
    expect(loraCount(4096, 4096, 8)).toBe(65_536);
  });
});

describe("LoRA on the tiny model", () => {
  for (const lang of ["en", "ja"] as const) {
    const base = pretrain(lang);
    const { world } = base;

    it(`${lang}: the update from full fine-tuning has a lower rank than random numbers`, () => {
      const run = fullRun(base);
      for (let i = 0; i < STEPS; i++) run.step();
      const update = updateOf(base.model.blocks[1]!.up, run.model.blocks[1]!.up);
      const noise = randomLike(update, 3);
      expect(lowRank(update, 4).kept).toBeGreaterThan(0.7);
      expect(lowRank(update, 4).kept).toBeGreaterThan(lowRank(noise, 4).kept + 0.3);
    });

    it(`${lang}: each rank learns its chats and leaves the base matrices alone`, () => {
      const trained = adapterRuns(base, "colors");
      for (let i = 0; i < TOTAL_STEPS; i++) trained.step();
      expect(trained.runs.map((a) => a.rank)).toEqual([...RANKS]);
      const question = probeQuestions(world).colors;
      for (const a of trained.runs) {
        expect(baseUntouched(base, a)).toBe(true);
        expect(a.curve.at(-1)![1]).toBeLessThan(a.curve[0]![1] / 10);
        expect(answerOf(withAdapter(a), world, question)).toEqual([...world.say.answer(probeAnswers(world).colors), END]);
        expect(mergeGap(a, world, question)).toBeLessThan(1e-9);
        expect(answerOf(merge(a.model, a.lora), world, question)).toEqual(answerOf(withAdapter(a), world, question));
        expect(trainedNumbers(a) / modelSize(base.model)).toBeLessThan(0.25);
      }
      const [one, eight] = [trained.runs[0]!, trained.runs.at(-1)!];
      expect(trainedNumbers(one) / modelSize(base.model)).toBeLessThan(0.04);
      expect(trainedNumbers(eight)).toBeGreaterThan(trainedNumbers(one));
      expect(answerOf(base.model, world, question)).not.toContain(END);
    });
  }
});
