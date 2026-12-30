import { describe, expect, it } from "vitest";
import { attempts, GOOD, LETTER_LOSS } from "./breaking";
import { byNorm, byValue, lengthOf, turn, valueEffect } from "./clip";
import { FP16_MAX, KINDS, LOGS, logOf, STEPS } from "./logs";

const broke = (peak: number, warmup: number) => attempts(peak, warmup).filter((a) => a.outcome === "broke").length;

describe("raising the learning rate until the run breaks", () => {
  it("guessing letters by frequency costs about 2.9 nats", () => {
    expect(LETTER_LOSS).toBeGreaterThan(2.85);
    expect(LETTER_LOSS).toBeLessThan(2.95);
  });

  it("a safe rate learns from every start", () => {
    for (const a of attempts(0.01, 0)) {
      expect(a.outcome).toBe("learned");
      expect(a.val).toBeLessThan(GOOD);
    }
  });

  it("0.1 still learns from every start, only worse", () => {
    expect(broke(0.1, 0)).toBe(0);
    expect(attempts(0.1, 0).every((a) => a.outcome === "worse")).toBe(true);
  });

  it("at 0.2 most starts break, and a long warmup saves all of them", () => {
    expect(broke(0.2, 0)).toBeGreaterThanOrEqual(3);
    expect(broke(0.2, 100)).toBeLessThan(broke(0.2, 0));
    expect(broke(0.2, 300)).toBe(0);
  });

  it("start A breaks at 0.2 without warmup and is saved by 100 steps of it", () => {
    expect(attempts(0.2, 0)[0]!.outcome).toBe("broke");
    expect(attempts(0.2, 100)[0]!.outcome).not.toBe("broke");
  });

  it("at 0.5 no warmup helps, and a broken run has no neuron left", () => {
    for (const w of [0, 100, 300]) expect(broke(0.5, w)).toBeGreaterThanOrEqual(3);
    const dead = attempts(0.5, 300).filter((a) => a.outcome === "broke");
    for (const a of dead) expect(a.alive).toBe(0);
  });

  it("a broken run ends at the letter-frequency loss", () => {
    for (const a of attempts(0.2, 0).filter((x) => x.outcome === "broke")) expect(Math.abs(a.val - LETTER_LOSS)).toBeLessThan(0.1);
  });
});

describe("clipping a gradient", () => {
  it("by norm keeps the direction and caps the length", () => {
    const g = [3, 4] as const;
    expect(byNorm(g, 1)).toEqual([0.6, 0.8]);
    expect(lengthOf(byNorm(g, 1))).toBeCloseTo(1, 12);
    expect(turn(g, byNorm(g, 1))).toBeCloseTo(0, 6);
    expect(byNorm(g, 10)).toEqual(g);
  });

  it("by value caps each number and can turn the arrow", () => {
    expect(byValue([3, 0.5], 1)).toEqual([1, 0.5]);
    expect(turn([3, 0.5], byValue([3, 0.5], 1))).toBeGreaterThan(15);
    expect(turn([3, 3], byValue([3, 3], 1))).toBeCloseTo(0, 6);
  });

  it("names what clipping by value did at the whole degrees the stage shows", () => {
    expect(valueEffect([3.5, 0.5], 1.5)).toBe("turned");
    expect(valueEffect([2.25, 0.25], 2)).toBe("turned");
    expect(turn([2.25, 0.25], byValue([2.25, 0.25], 2))).toBeLessThan(1);
    expect(valueEffect([3.5, 3.5], 1.5)).toBe("kept");
    expect(valueEffect([1.5, 1.5], 1.5)).toBe("none");
  });
});

describe("the made-up run logs", () => {
  const at = (series: readonly (readonly [number, number])[], step: number) => series.find(([s]) => s >= step)![1];

  it("there is one log of each kind", () => {
    expect(new Set(LOGS.map((l) => l.kind))).toEqual(new Set(KINDS));
  });

  it("the spike jumps with the gradient norm and comes back", () => {
    const l = logOf("spike");
    expect(at(l.loss, 6200) - at(l.loss, 6000)).toBeGreaterThan(1);
    expect(at(l.norm, 6200) / at(l.norm, 6000)).toBeGreaterThan(5);
    expect(l.loss.at(-1)![1]).toBeLessThan(at(l.loss, 6000));
    expect(l.nanAt).toBeNull();
  });

  it("divergence: the gradient norm climbs long before the loss, then NaN", () => {
    const l = logOf("diverge");
    expect(l.nanAt).not.toBeNull();
    expect(at(l.norm, 5800) / at(l.norm, 4500)).toBeGreaterThan(5);
    expect(Math.abs(at(l.loss, 5800) - at(l.loss, 4500))).toBeLessThan(0.2);
    expect(l.loss.at(-1)![1]).toBeGreaterThan(4);
    expect(l.loss.at(-1)![0]).toBeLessThan(l.nanAt!);
  });

  it("overfitting: training loss falls while validation loss rises", () => {
    const l = logOf("overfit");
    expect(l.loss.at(-1)![1]).toBeLessThan(at(l.loss, 4000));
    expect(l.val.at(-1)![1] - Math.min(...l.val.map(([, v]) => v))).toBeGreaterThan(0.3);
  });

  it("a learning rate that is too low barely moves the loss", () => {
    const l = logOf("slow");
    expect(l.loss.at(-1)![1]).toBeGreaterThan(4.3);
    expect(l.loss.at(-1)![0]).toBe(STEPS);
  });

  it("overflow: only the largest activation warns, by climbing to the fp16 limit", () => {
    const l = logOf("overflow");
    const normal = logOf("spike");
    expect(l.nanAt).not.toBeNull();
    expect(l.activation.at(-1)![1]).toBeGreaterThan(0.85 * FP16_MAX);
    expect(at(l.activation, 3000)).toBeLessThan(FP16_MAX / 20);
    expect(Math.abs(l.loss.at(-1)![1] - at(normal.loss, l.loss.at(-1)![0]))).toBeLessThan(0.2);
    expect(l.norm.at(-1)![1]).toBeLessThan(0.5);
  });
});
