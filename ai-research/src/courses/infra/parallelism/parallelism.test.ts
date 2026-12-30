import { describe, expect, it } from "vitest";
import { matmul } from "../../../lib/math";
import { bubbleShare, simulate, summarize } from "./pipeline";
import { W, X, split } from "./tensorSplit";
import { STAGES, perGpu } from "./zero";

describe("tensor parallelism", () => {
  it("gives the same answer as one GPU, split either way", () => {
    const whole = matmul(X, W);
    for (const gpus of [1, 2, 4])
      for (const how of ["columns", "rows"] as const) expect(split(X, W, gpus, how).combined).toEqual(whole);
  });

  it("stores a quarter of the weights on each of 4 GPUs", () => {
    for (const how of ["columns", "rows"] as const)
      for (const p of split(X, W, 4, how).pieces) expect(p.w.flat()).toHaveLength(4);
  });

  it("computes whole columns of Y with a column split, and full-size partial sums with a row split", () => {
    const whole = matmul(X, W);
    const byCols = split(X, W, 2, "columns").pieces[1]!;
    expect(byCols.y).toEqual(whole.map((r) => r.slice(2)));
    const byRows = split(X, W, 2, "rows").pieces[0]!;
    expect(byRows.y[0]).toHaveLength(4);
    expect(byRows.y).not.toEqual(whole);
  });
});

describe("pipeline schedules", () => {
  it("leaves the share of time idle that GPipe predicts, (p − 1) / (m + p − 1)", () => {
    for (const [p, m] of [[4, 1], [4, 4], [4, 16], [8, 8]] as const) {
      expect(summarize(simulate("gpipe", p, m), p, m).bubble).toBeCloseTo(bubbleShare(p, m), 10);
      expect(summarize(simulate("1f1b", p, m), p, m).bubble).toBeCloseTo(bubbleShare(p, m), 10);
    }
  });

  it("shrinks the bubble as micro-batches are added", () => {
    expect(bubbleShare(4, 1)).toBeCloseTo(0.75);
    expect(bubbleShare(4, 16)).toBeCloseTo(3 / 19);
  });

  it("keeps at most p micro-batches in flight with 1F1B, but all m with GPipe", () => {
    expect(summarize(simulate("gpipe", 4, 12), 4, 12).inFlight).toBe(12);
    expect(summarize(simulate("1f1b", 4, 12), 4, 12).inFlight).toBe(4);
  });

  it("runs every step once and never two at a time on one GPU", () => {
    const ops = simulate("1f1b", 4, 6);
    expect(ops).toHaveLength(4 * 6 * 2);
    for (let s = 0; s < 4; s++) {
      const mine = ops.filter((o) => o.stage === s).sort((a, b) => a.start - b.start);
      for (let i = 1; i < mine.length; i++) expect(mine[i]!.start).toBeGreaterThanOrEqual(mine[i - 1]!.end);
    }
  });
});

describe("ZeRO", () => {
  it("matches the paper's 7.5B model on 64 GPUs: 120, 31.4, 16.6, and 1.88 GB", () => {
    const gb = STAGES.map((s) => perGpu(7.5e9, 64, s) / 1e9);
    expect(gb[0]).toBeCloseTo(120);
    expect(gb[1]).toBeCloseTo(31.4, 1);
    expect(gb[2]).toBeCloseTo(16.6, 1);
    expect(gb[3]).toBeCloseTo(1.88, 2);
  });
});
