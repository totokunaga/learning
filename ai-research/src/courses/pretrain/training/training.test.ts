import { describe, expect, it } from "vitest";
import { BASE, train, type Decay } from "../shared/run";
import { accumulationGap, BATCHES, configFor, EXAMPLES, lowest } from "./batch";
import { SAVE_COST, story } from "./crash";
import { BOUNCE_PEAK, SLOW_PEAK, verdict } from "./schedule";

describe("batch size and gradient accumulation", () => {
  it("reads the same number of examples with every batch size", () => {
    for (const b of BATCHES) expect(configFor(b).steps * b).toBe(EXAMPLES);
  });
  it("gets the same gradient from micro-batches as from one big batch", () => {
    for (const b of BATCHES) expect(accumulationGap(b)).toBeLessThan(1e-12);
  });
  it("does better with batch 32 than with 128 when both read the same number of examples", () => {
    const final = (b: 32 | 128) => train(configFor(b)).log.at(-1)!.val!;
    expect(final(32)).toBeLessThan(final(128) - 0.03);
  });

  it("calls batches 8 and 128 a tie, because their losses agree to the three decimals shown", () => {
    const final = Object.fromEntries(BATCHES.map((b) => [b, train(configFor(b)).log.at(-1)!.val!]));
    expect(lowest({ 8: final[8], 128: final[128] })).toEqual([8, 128]);
    expect(lowest(final)).toEqual([32]);
  });
});

describe("the learning-rate schedule", () => {
  const logOf = (peak: number, decay: Decay) => train({ ...BASE, schedule: { ...BASE.schedule, peak, decay } }).log;
  const end = (peak: number, decay: Decay) => logOf(peak, decay).at(-1)!.val!;

  it("calls a peak slow where the loss still falls at the end and a constant rate beats a decay", () => {
    for (const decay of ["constant", "cosine"] as const) {
      const vals = logOf(SLOW_PEAK, decay).filter((p) => p.val !== null);
      expect(vals.at(-2)!.val!).toBeGreaterThan(vals.at(-1)!.val!);
    }
    expect(end(SLOW_PEAK, "constant")).toBeLessThan(end(SLOW_PEAK, "cosine") - 0.03);
    expect(verdict({ ...BASE.schedule, peak: SLOW_PEAK }, 2.1)).toBe("slow");
  });

  it("from the bounce peak up, a decay ends well below a constant rate", () => {
    expect(end(BOUNCE_PEAK, "cosine")).toBeLessThan(end(BOUNCE_PEAK, "constant") - 0.05);
    expect(verdict({ ...BASE.schedule, peak: BOUNCE_PEAK, decay: "constant" }, 2.1)).toBe("bouncing");
    expect(verdict({ ...BASE.schedule, peak: 0.01, decay: "constant" }, 2.1)).toBe("flat");
    expect(verdict({ ...BASE.schedule, peak: 0.1, decay: "constant" }, 2.6)).toBe("unsettled");
  });
});

describe("checkpoints", () => {
  const clean = story(50, "all", null);
  it("costs only saving time when nothing crashes", () => {
    expect(clean.saves).toHaveLength(BASE.steps / 50 - 1);
    expect(clean.total).toBe(BASE.steps + clean.saving);
    expect(clean.saving).toBe((BASE.steps / 50 - 1) * SAVE_COST);
  });

  it("redoes the steps after the last checkpoint and then matches the run without a crash", () => {
    const s = story(50, "all", 230);
    expect(s.crash).toEqual({ time: 230 + 4 * SAVE_COST, step: 230, back: 200 });
    expect(s.redone).toBe(30);
    expect(s.total).toBe(BASE.steps + s.redone + s.saving);
    expect(s.final).toBe(clean.final);
  });

  it("starts the whole schedule over when only the weights were saved", () => {
    const s = story(50, "weights", 230);
    expect(s.total).toBeGreaterThan(230 + BASE.steps);
    expect(s.pieces[1]).toHaveLength(BASE.steps);
  });

  it("trades saving time against lost steps as the interval changes", () => {
    const lost = (every: number) => [100, 230, 370, 510].reduce((sum, c) => sum + story(every, "all", c).redone, 0);
    expect(story(10, "all", null).saving).toBeGreaterThan(story(200, "all", null).saving);
    expect(lost(10)).toBeLessThan(lost(200));
  });
});
