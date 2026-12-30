import { describe, expect, it } from "vitest";
import { LLAMA3, globalBatch, trainingSeconds } from "./batch";
import { DATA, LEARNING_RATE, STEPS, batchAt, globalBatch as dpBatch, gradient, shards, spread, train, type Weights } from "./dataParallel";

describe("data parallelism on a toy line", () => {
  it("gives every worker its own part of the data, with nothing left out", () => {
    const parts = shards(4);
    expect(parts.flat().sort((a, b) => a - b)).toEqual(DATA.map((_, i) => i));
    expect(dpBatch(4)).toBe(16);
  });

  it("keeps the copies identical at every step after an all-reduce", () => {
    for (const f of train(4, true)) expect(spread(f.weights)).toEqual({ w: 0, b: 0 });
  });

  it("takes the same steps as one worker that reads the whole global batch", () => {
    const parts = shards(4);
    let one: Weights = { w: 0, b: 0 };
    for (let t = 0; t < STEPS; t++) {
      const g = gradient(one, parts.flatMap((s) => batchAt(s, t)));
      one = { w: one.w - LEARNING_RATE * g.w, b: one.b - LEARNING_RATE * g.b };
    }
    const end = train(4, true)[STEPS]!.weights[0]!;
    expect(end.w).toBeCloseTo(one.w, 12);
    expect(end.b).toBeCloseTo(one.b, 12);
  });

  it("lets the copies drift apart without it, each toward its own stretch of the curve", () => {
    const end = train(4, false)[STEPS]!.weights;
    expect(spread(end).w).toBeGreaterThan(0.5);
    expect(end[0]!.w).toBeLessThan(end[3]!.w);
  });

  it("makes no difference with a single worker", () => {
    expect(train(1, false)).toEqual(train(1, true));
  });
});

describe("global batch", () => {
  it("gives Llama 3 405B 128 copies and about 16 million tokens per update", () => {
    const g = globalBatch(LLAMA3);
    expect(g.copies).toBe(128);
    expect(g.sequences).toBe(2048);
    expect(g.tokens).toBe(16_777_216);
  });

  it("keeps the batch when half the GPUs accumulate two passes", () => {
    const half = globalBatch({ ...LLAMA3, gpus: 8192, accumulation: 2 });
    expect(half.tokens).toBe(globalBatch(LLAMA3).tokens);
  });

  it("would take one H100 thousands of years for Llama 3 405B's compute", () => {
    const year = 365.25 * 24 * 3600;
    expect(trainingSeconds(3.8e25, 1, 400e12) / year).toBeGreaterThan(3000);
    expect(trainingSeconds(3.8e25, 16384, 400e12) / (24 * 3600)).toBeCloseTo(67, 0);
  });
});
