import { describe, expect, it } from "vitest";
import { DURATION, OUTAGE, RETAIN_S, simulate, summarize } from "./lag";

const down = OUTAGE.to - OUTAGE.from;

describe("simulate", () => {
  it("builds lag at the produce rate while the consumer is down", () => {
    const frames = simulate({ produce: 400, consume: 1000 });
    expect(frames[OUTAGE.from]!.lag).toBe(0);
    expect(frames[OUTAGE.to]!.lag).toBe(400 * down);
    expect(frames).toHaveLength(DURATION + 1);
  });

  it("drains lag at consume minus produce, so catch-up takes lag / (consume - produce)", () => {
    const s = summarize(simulate({ produce: 400, consume: 1000 }));
    expect(s.peak).toBe(12_000);
    expect(s.catchUp).toBe(12_000 / (1000 - 400));
    expect(s.lost).toBe(0);
  });

  it("never catches up when the consumer is only as fast as the producer", () => {
    const frames = simulate({ produce: 500, consume: 500 });
    expect(summarize(frames).catchUp).toBeNull();
    expect(frames.at(-1)!.lag).toBe(500 * down);
  });

  it("loses messages once lag passes what the broker keeps", () => {
    const frames = simulate({ produce: 1000, consume: 500 });
    for (const f of frames) expect(f.lag).toBeLessThanOrEqual(1000 * RETAIN_S);
    const firstLoss = frames.find((f) => f.lost > 0)!;
    // 5,000 behind before the restart, 35,000 at the restart, then 500 more each second: past 60,000 after 50 s.
    expect(frames[OUTAGE.to]!.lag).toBe(500 * OUTAGE.from + 1000 * down);
    expect(firstLoss.t).toBe(OUTAGE.to + 51);
    expect(summarize(frames).lost).toBeGreaterThan(0);
  });

  it("keeps the offsets consistent: end - committed is the lag, and the committed offset never moves back", () => {
    const frames = simulate({ produce: 700, consume: 900 });
    frames.forEach((f, i) => {
      expect(f.lag).toBe(f.end - f.committed);
      if (i > 0) expect(f.committed).toBeGreaterThanOrEqual(frames[i - 1]!.committed);
    });
  });
});
