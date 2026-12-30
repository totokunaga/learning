import { describe, expect, it } from "vitest";
import { schedule, summarize } from "./checkpoint";
import { MODELS, largest, largestBatch, layerActivations, perParam, total, usage, type Model, type Setup } from "./memory";

const GB = 1e9;
const setup = (s: Partial<Setup> = {}): Setup => ({ precision: "mixed", optimizer: "adam", batch: 1, seq: 2048, keepScores: true, ...s });
const sum = (p: ReturnType<typeof perParam>) => p.weights + p.grads + p.optimizer;

describe("bytes per parameter", () => {
  it("costs 16 bytes with Adam, in 32-bit or in mixed precision", () => {
    expect(sum(perParam("mixed", "adam"))).toBe(16);
    expect(sum(perParam("fp32", "adam"))).toBe(16);
    expect(sum(perParam("mixed", "sgd"))).toBe(8);
    expect(sum(perParam("fp32", "sgd"))).toBe(8);
  });

  it("matches the ZeRO paper: 1.5B parameters need 24 GB of states, 7.5B need 120 GB", () => {
    const gpt2: Model = { ...MODELS["gpt2-xl"], params: 1.5e9 };
    const u = usage(gpt2, setup({ batch: 0 }));
    expect(u.weights).toBeCloseTo(3 * GB);
    expect(total(u)).toBeCloseTo(24 * GB);
    expect(total(usage({ ...gpt2, params: 7.5e9 }, setup({ batch: 0 })))).toBeCloseTo(120 * GB);
  });
});

describe("the largest part", () => {
  it("names every part that ties for the most bytes", () => {
    const small = MODELS["gpt2-small"];
    const short = { batch: 1, seq: 256 };
    expect(largest(usage(small, setup({ precision: "fp32", optimizer: "sgd", ...short }))).parts).toEqual(["weights", "grads"]);
    expect(largest(usage(small, setup({ precision: "fp32", optimizer: "momentum", ...short }))).parts).toEqual(["weights", "grads", "optimizer"]);
    expect(largest(usage(small, setup({ precision: "fp32", optimizer: "adam", ...short }))).parts).toEqual(["optimizer"]);
  });
});

describe("activations", () => {
  it("follows s·b·h·(34 + 5as/h) bytes per layer", () => {
    const m = MODELS["llama-7b"];
    expect(layerActivations(m, setup())).toBe(2048 * 4096 * (34 + 80));
    expect(layerActivations(m, setup({ keepScores: false }))).toBe(2048 * 4096 * 34);
  });

  it("grows in step with the batch and faster than the length when scores are kept", () => {
    const m = MODELS["gpt2-small"];
    const at = (s: Partial<Setup>) => layerActivations(m, setup({ seq: 1024, ...s }));
    expect(at({ batch: 8 })).toBe(8 * at({ batch: 1 }));
    expect(at({ seq: 2048 }) / at({ seq: 1024 })).toBeGreaterThan(2);
    expect(at({ seq: 2048, keepScores: false }) / at({ keepScores: false })).toBe(2);
  });

  it("does not fit LLaMA 7B with Adam on one 80 GB GPU, even with one sequence", () => {
    const m = MODELS["llama-7b"];
    expect(total(usage(m, setup()))).toBeGreaterThan(80 * GB);
    expect(largestBatch(m, setup(), 80 * GB)).toBe(0);
  });

  it("fits GPT-2 small in 32-bit on a 24 GB card", () => {
    const m = MODELS["gpt2-small"];
    const s = setup({ precision: "fp32", seq: 1024 });
    const most = largestBatch(m, s, 24 * GB);
    expect(most).toBeGreaterThan(8);
    expect(total(usage(m, { ...s, batch: most }))).toBeLessThanOrEqual(24 * GB);
    expect(total(usage(m, { ...s, batch: most + 1 }))).toBeGreaterThan(24 * GB);
  });
});

describe("gradient checkpointing", () => {
  it("keeps every input when every layer is a checkpoint", () => {
    const s = summarize(schedule(16, 1));
    expect(s).toEqual({ peak: 16, time: 48, recomputed: 0 });
  });

  it("holds 7 inputs instead of 16 with a checkpoint every 4 layers, for 12 extra forward steps", () => {
    const s = summarize(schedule(16, 4));
    expect(s).toEqual({ peak: 7, time: 60, recomputed: 12 });
  });

  it("saves nothing with a single checkpoint, and does best near the square root of the depth", () => {
    expect(summarize(schedule(16, 16)).peak).toBe(16);
    const peaks = Array.from({ length: 16 }, (_, i) => summarize(schedule(16, i + 1)).peak);
    expect(Math.min(...peaks)).toBe(7);
    expect(peaks[4 - 1]).toBe(7);
    expect(peaks[2 - 1]).toBeGreaterThan(7);
    expect(peaks[8 - 1]).toBeGreaterThan(7);
  });

  it("goes backward through every layer once, last to first, and holds only the first input at the end", () => {
    const steps = schedule(16, 4);
    const back = steps.filter((s) => s.phase === "backward").map((s) => s.layer);
    expect(back).toEqual(Array.from({ length: 16 }, (_, i) => 16 - i));
    for (const s of steps.filter((x) => x.phase === "backward")) expect(s.held).toContain(s.layer);
    expect(steps.at(-1)?.held).toEqual([1]);
  });
});
