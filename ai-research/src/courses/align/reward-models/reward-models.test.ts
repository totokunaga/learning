import { describe, expect, it } from "vitest";
import { ANSWERS, chanceFirst, fit, LABELERS, PAIRS, RIGHT_WRONG_PAIRS, score, simulate, wrongOverRight } from "./bt";
import { BETAS, optimize, peak, STEPS, words } from "./goodhart";

const best = (w: ReturnType<typeof fit>) => ANSWERS.map((a, i) => ({ id: a.id, s: score(w, i) })).sort((x, y) => y.s - x.s)[0]!.id;

describe("Bradley–Terry from pairwise labels", () => {
  it("has every pair once", () => {
    expect(PAIRS).toHaveLength(28);
    expect(new Set(PAIRS.map(([a, b]) => [Math.min(a, b), Math.max(a, b)].join())).size).toBe(28);
  });
  it("gives no preference before any label", () => {
    expect(chanceFirst(fit([]), 0)).toBe(0.5);
  });
  it("learns from one label which answer won", () => {
    const w = fit([{ pair: 0, winner: 1 }]);
    expect(chanceFirst(w, 0)).toBeLessThan(0.5);
  });
  it("learns a careful labeler's taste: right answers above wrong ones", () => {
    const w = fit(simulate("careful", 56, 7));
    expect(w.correct).toBeGreaterThan(1);
    expect(wrongOverRight(w)).toBe(0);
    expect(ANSWERS.find((a) => a.id === best(w))!.f.correct).toBe(1);
  });
  it("learns the length habit of a labeler who likes long answers, and ranks wrong answers higher", () => {
    const [careful, long] = [fit(simulate("careful", 40, 7)), fit(simulate("long", 40, 8))];
    expect(long.length).toBeGreaterThan(long.correct);
    expect(wrongOverRight(long)).toBeGreaterThan(wrongOverRight(careful));
    expect(wrongOverRight(long)).toBeLessThanOrEqual(RIGHT_WRONG_PAIRS);
  });
  it("is less sure with careless labels", () => {
    const [careful, careless] = [fit(simulate("careful", 40, 7)), fit(simulate("careless", 40, 9))];
    expect(careless.correct).toBeLessThan(careful.correct);
    expect(LABELERS.careless.random).toBeGreaterThan(0);
  });
});

describe("over-optimizing a flawed reward", () => {
  it("raises the true quality at first, then lowers it while the proxy keeps rising, without a KL penalty", () => {
    const run = optimize(0);
    const top = peak(run);
    expect(top.gold).toBeGreaterThan(run[0]!.gold + 0.5);
    expect(top.step).toBeGreaterThan(20);
    expect(top.step).toBeLessThan(STEPS - 40);
    expect(run.at(-1)!.gold).toBeLessThan(run[0]!.gold);
    expect(run.at(-1)!.proxy).toBeGreaterThan(top.proxy);
    expect(words(run.at(-1)!.length)).toBeGreaterThan(150);
  });
  it("stops nearer the best true quality with a KL penalty, and moves less with a larger one", () => {
    const [none, mid, big] = BETAS.map((b) => optimize(b));
    expect(mid!.at(-1)!.gold).toBeGreaterThan(none!.at(-1)!.gold + 1);
    expect(mid!.at(-1)!.gold).toBeGreaterThan(peak(none!).gold - 0.2);
    expect(big!.at(-1)!.kl).toBeLessThan(mid!.at(-1)!.kl);
    expect(mid!.at(-1)!.kl).toBeLessThan(none!.at(-1)!.kl);
  });
});
