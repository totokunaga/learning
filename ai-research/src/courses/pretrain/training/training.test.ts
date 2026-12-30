import { describe, expect, it } from "vitest";
import { BASE, train } from "../shared/run";
import { accumulationGap, BATCHES, configFor, EXAMPLES } from "./batch";
import { SAVE_COST, story } from "./crash";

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
