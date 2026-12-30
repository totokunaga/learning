import { describe, expect, it } from "vitest";
import { FILTERS, OUT, PICTURES, best, convolve, maxPool, patchSum, shift } from "./conv";
import { STEPS, advance, begin, verdict, type Run } from "./deep";
import { WORDS, gap } from "./memory";

const peak = (m: readonly (readonly number[])[]) => Math.max(...m.flat());

describe("a sliding filter", () => {
  it("answers strongly on the line it looks for and not at all on the other", () => {
    const upright = convolve(PICTURES.cross, FILTERS.upright);
    expect(peak(upright)).toBe(best(FILTERS.upright));
    /** The middle of the flat bar, away from the upright line. */
    expect(patchSum(PICTURES.cross, FILTERS.upright, 4, 1)).toBeLessThanOrEqual(0);
    expect(patchSum(PICTURES.cross, FILTERS.flat, 4, 1)).toBe(6);
  });
  it("gives the same answers, one place over, when the picture moves", () => {
    const [here, there] = [convolve(PICTURES.seven, FILTERS.flat), convolve(shift(PICTURES.seven), FILTERS.flat)];
    for (let r = 0; r < OUT; r++) for (let c = 1; c < OUT; c++) expect(there[r]![c]).toBe(here[r]![c - 1]);
  });
  it("keeps the strongest answer when it pools", () => {
    const m = convolve(PICTURES.seven, FILTERS.diagonal);
    expect(maxPool(m)).toHaveLength(OUT / 2);
    expect(peak(maxPool(m))).toBe(peak(m));
  });
});

describe("memory over a sequence", () => {
  it("fades in a plain recurrent network, and lasts in an LSTM that keeps its state", () => {
    expect(gap("rnn", 0.8)[0]).toBeGreaterThan(1);
    expect(gap("rnn", 0.8)[WORDS - 1]).toBeLessThan(0.02);
    expect(gap("lstm", 1)[WORDS - 1]).toBeGreaterThan(0.9);
    expect(gap("lstm", 0.7)[WORDS - 1]).toBeLessThan(0.02);
  });
});

describe("going deeper", () => {
  const last = (depth: number, shortcuts: boolean) => advance(begin(depth, shortcuts, 1), STEPS).history.at(-1)![1];
  it("fails to train 40 plain layers but trains them with shortcuts", () => {
    expect(last(40, false)).toBeGreaterThan(0.5);
    expect(last(40, true)).toBeLessThan(0.05);
  }, 20000);
  it("needs no shortcuts when the network is shallow", () => expect(last(4, false)).toBeLessThan(0.1));
  /** In steps of 10, as the page trains, so the history has a point every 10 steps. */
  const play = (depth: number, shortcuts: boolean, seed: number) => {
    let run: Run = begin(depth, shortcuts, seed);
    while (run.step < STEPS) run = advance(run, 10);
    return run;
  };
  it("tells a run that learned and jumped back from one that is stuck or still moving", () => {
    expect(verdict(begin(20, false, 1))).toBe("untrained");
    expect(verdict(play(20, false, 1))).toBe("relapsed");
    expect(verdict(play(40, false, 1))).toBe("stuck");
    expect(verdict(play(30, false, 1))).toBe("unsettled");
  }, 30000);
});
