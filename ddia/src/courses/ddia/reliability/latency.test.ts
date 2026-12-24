import { describe, expect, it } from "vitest";
import { pageLoads, percentile, slowPageShare, summarize } from "./latency";

describe("response time percentiles", () => {
  it("takes the nearest rank", () => {
    const sorted = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(sorted, 50)).toBe(50);
    expect(percentile(sorted, 99)).toBe(99);
    expect(percentile(sorted, 100)).toBe(100);
    expect(percentile([7], 99.9)).toBe(7);
  });

  it("has a fast median and a slow tail for one backend call", () => {
    const s = summarize(pageLoads(1, 10_000));
    expect(s.p50).toBeGreaterThan(25);
    expect(s.p50).toBeLessThan(35);
    expect(s.p999).toBeGreaterThan(300);
    expect(s.mean).toBeGreaterThan(s.p50);
    expect(s.slow).toBeCloseTo(0.01, 2);
  });

  it("makes most pages slow when a page needs 100 backend calls", () => {
    expect(slowPageShare(1)).toBeCloseTo(0.01, 5);
    expect(slowPageShare(100)).toBeCloseTo(0.634, 3);
    const s = summarize(pageLoads(100, 4_000));
    expect(s.slow).toBeGreaterThan(0.58);
    expect(s.slow).toBeLessThan(0.69);
    expect(s.p50).toBeGreaterThan(250);
  });
});
