import { describe, expect, it } from "vitest";
import { CHIPS, mfu, PRESETS, tokensFor, trainingDays } from "./mfu";
import { ANSWERS, bottleneck, breakdown, gpuUtilization, mfu as stepMfu, RUNS, simulate, stepTime, withFix, type RunId } from "./timeline";

const ids = Object.keys(RUNS) as RunId[];

describe("the made-up profiler timelines", () => {
  it("shows each run's intended problem as its bottleneck", () => {
    for (const id of ids) expect(bottleneck(simulate(withFix(id, false)))).toBe(ANSWERS[id]);
  });

  it("makes every step faster with its fix, and run D has none", () => {
    for (const id of ids) {
      const before = stepTime(simulate(withFix(id, false)));
      const after = stepTime(simulate(withFix(id, true)));
      if (RUNS[id].fix) expect(after).toBeLessThan(0.8 * before);
      else expect(after).toBe(before);
    }
  });

  it("never runs two kernels at once, and starts each kernel after its launch", () => {
    for (const id of ids) {
      const blocks = simulate(withFix(id, false));
      const kernels = blocks.filter((b) => b.lane === "gpu");
      const launches = blocks.filter((b) => b.kind === "launch");
      for (let i = 1; i < kernels.length; i++) expect(kernels[i]!.start).toBeGreaterThanOrEqual(kernels[i - 1]!.end - 1e-9);
      kernels.forEach((k, i) => expect(k.start).toBeGreaterThanOrEqual(launches[i]!.end - 1e-9));
    }
  });

  it("lets the CPU run far ahead of the GPU and then wait", () => {
    const blocks = simulate(RUNS.d.run);
    const lastLaunch = Math.max(...blocks.filter((b) => b.kind === "launch").map((b) => b.end));
    expect(lastLaunch).toBeLessThan(0.05 * stepTime(blocks));
    expect(blocks.some((b) => b.lane === "cpu" && b.kind === "wait")).toBe(true);
  });

  it("can show a busy GPU with a low MFU", () => {
    const blocks = simulate(RUNS.b.run);
    expect(gpuUtilization(blocks)).toBeGreaterThan(0.99);
    expect(stepMfu(blocks)).toBeLessThan(0.25);
  });

  it("accounts for every moment of the step exactly once", () => {
    for (const id of ids) {
      const blocks = simulate(withFix(id, true));
      const total = Object.values(breakdown(blocks)).reduce((a, b) => a + b, 0);
      expect(total).toBeCloseTo(stepTime(blocks), 9);
    }
  });
});

describe("MFU from published numbers", () => {
  it("gives LLaMA 65B about 47.6% on A100s and 21 days for 1.4T tokens", () => {
    const p = PRESETS.llama;
    expect(mfu(p)).toBeCloseTo(0.476, 3);
    expect(trainingDays(p.tokens, p.tokensPerChip, p.chips)).toBeCloseTo(20.8, 1);
  });

  it("matches PaLM's reported 45.7% without attention", () => {
    expect(mfu(PRESETS.palm)).toBeCloseTo(0.457, 3);
  });

  it("needs about 3.2 times the tokens per second for the same MFU on an H100", () => {
    const need = tokensFor(65.2e9, "h100", mfu(PRESETS.llama));
    expect(need / 380).toBeCloseTo(CHIPS.h100.peakTFLOPS / CHIPS.a100.peakTFLOPS, 9);
    expect(Math.round(need)).toBe(1205);
  });
});
