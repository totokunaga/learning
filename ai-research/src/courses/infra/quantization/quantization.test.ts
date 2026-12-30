import { describe, expect, it } from "vitest";
import { FORMATS, gapAfterOne, roundTo } from "./formats";
import { TYPICAL, WITH_OUTLIER } from "./gpt2";
import { bitsPerWeight, errors, outlierThreshold, quantize, quantizeKeepingOutliers, std } from "./quantize";

describe("number formats", () => {
  it("has the largest values of the standards: 65,504, 448, and 57,344", () => {
    expect(FORMATS.fp16.max).toBe(65504);
    expect(FORMATS.e4m3.max).toBe(448);
    expect(FORMATS.e5m2.max).toBe(57344);
    expect(FORMATS.bf16.max).toBeCloseTo(3.39e38, -36);
    expect(FORMATS.fp32.max).toBeCloseTo(3.4028235e38, -31);
  });

  it("gives bf16 the range of fp32 but fewer digits than fp16", () => {
    expect(roundTo(1e5, FORMATS.fp16)).toBeNull();
    expect(roundTo(1e5, FORMATS.bf16)).toBe(99840);
    expect(gapAfterOne(FORMATS.bf16)).toBe(1 / 128);
    expect(gapAfterOne(FORMATS.fp16)).toBe(1 / 1024);
  });

  it("rounds like the hardware, ties to even", () => {
    expect(roundTo(1 + 1 / 16, FORMATS.e4m3)).toBe(1);
    expect(roundTo(1 + 3 / 16, FORMATS.e4m3)).toBe(1.25);
    expect(roundTo(Math.PI, FORMATS.bf16)).toBe(3.140625);
    expect(roundTo(500, FORMATS.e4m3)).toBeNull();
    expect(roundTo(2.5, FORMATS.int8)).toBe(2);
  });
});

describe("integer quantization of GPT-2 weights", () => {
  it("halves the error with every extra bit, roughly", () => {
    const e = (b: number) => errors(TYPICAL, quantize(TYPICAL, b, "symmetric").values).meanAbs;
    for (let b = 3; b <= 7; b++) expect(e(b + 1) / e(b)).toBeLessThan(0.6);
    expect(e(8) / std(TYPICAL)).toBeLessThan(0.01);
  });

  it("never errs by more than half a step inside the range", () => {
    const q = quantize(TYPICAL, 4, "symmetric");
    expect(errors(TYPICAL, q.values).maxAbs).toBeLessThanOrEqual(q.scales[0]! / 2 + 1e-12);
  });

  it("reads back r = s(q − z) with a zero point for an asymmetric range", () => {
    const w = [0, 0.1, 0.2, 0.3];
    const q = quantize(w, 2, "asymmetric");
    expect(q.zeros[0]).toBe(0);
    expect(q.values.map((v) => +v.toFixed(6))).toEqual([0, 0.1, 0.2, 0.3]);
    const shifted = quantize([-0.1, 0, 0.1, 0.2], 2, "asymmetric");
    expect(shifted.zeros[0]).toBe(1);
  });
});

describe("one outlier", () => {
  const one = quantize(WITH_OUTLIER, 4, "symmetric");
  it("rounds most of the column to zero when it shares one scale with an outlier", () => {
    expect(errors(WITH_OUTLIER, one.values).zeroed).toBeGreaterThan(200);
  });

  it("does much better with a scale per group of 16, or with the outlier kept aside", () => {
    const base = errors(WITH_OUTLIER, one.values).meanAbs;
    const grouped = errors(WITH_OUTLIER, quantize(WITH_OUTLIER, 4, "symmetric", 16).values).meanAbs;
    const kept = quantizeKeepingOutliers(WITH_OUTLIER, 4, outlierThreshold(WITH_OUTLIER));
    expect(grouped).toBeLessThan(base / 3);
    expect(kept.outliers).toEqual([10, 224]);
    expect(errors(WITH_OUTLIER, kept.values).meanAbs).toBeLessThan(base / 3);
  });

  it("pays one 16-bit scale per group: 5 bits per weight for groups of 16 at 4 bits", () => {
    expect(bitsPerWeight(4, 16, "symmetric")).toBe(5);
    expect(bitsPerWeight(4, 128, "symmetric")).toBe(4.125);
  });
});
