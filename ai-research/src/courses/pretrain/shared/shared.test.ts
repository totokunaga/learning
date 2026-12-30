import { describe, expect, it } from "vitest";
import { TRAIN } from "./book";
import { BASE, batchGradient, rateAt, Run, train } from "./run";
import { adamwStep, clip, countParameters, lossOf, newMemory, normOf, start } from "./tinyLm";

const shape = { context: 4, embed: 3, hidden: 5 };

describe("the tiny letter model", () => {
  it("computes the same gradient as a numerical derivative", () => {
    const p = start(shape, 3);
    const at = Int32Array.from([10, 99, 2000]);
    const g = new Float64Array(p.length);
    lossOf(shape, p, TRAIN, at, g);
    for (const i of [0, 7, 40, 100, p.length - 1]) {
      const q = p.slice();
      q[i]! += 1e-6;
      const up = lossOf(shape, q, TRAIN, at);
      q[i]! -= 2e-6;
      expect((up - lossOf(shape, q, TRAIN, at)) / 2e-6).toBeCloseTo(g[i]!, 6);
    }
  });

  it("starts near the loss of a uniform guess over its 32 letters", () => {
    expect(lossOf(shape, start(shape, 1), TRAIN, Int32Array.from([50, 500, 5000, 20000]))).toBeCloseTo(Math.log(32), 0);
    expect(countParameters(BASE.shape)).toBe(5472);
  });

  it("takes an AdamW step of about the learning rate in each coordinate at first, and shrinks weights by the decay", () => {
    const p = Float64Array.from([1, -2]);
    adamwStep(p, Float64Array.from([0.5, -3]), newMemory(2), 0.1, { b1: 0.9, b2: 0.95, eps: 1e-8, decay: 0.1 });
    expect(p[0]).toBeCloseTo(1 * (1 - 0.01) - 0.1, 6);
    expect(p[1]).toBeCloseTo(-2 * (1 - 0.01) + 0.1, 6);
  });

  it("clips a long gradient to the limit and keeps its direction", () => {
    const g = Float64Array.from([3, 4]);
    expect(clip(g, 1)).toBe(5);
    expect(normOf(g)).toBeCloseTo(1);
    expect(g[0]! / g[1]!).toBeCloseTo(0.75);
    const short = Float64Array.from([0.3, 0.4]);
    clip(short, 1);
    expect([...short]).toEqual([0.3, 0.4]);
  });
});

describe("a training run", () => {
  it("warms up, peaks, and decays to the floor", () => {
    const s = { peak: 1, warmup: 10, decay: "cosine", floor: 0.1 } as const;
    expect(rateAt(s, 0, 110)).toBeCloseTo(0.1);
    expect(rateAt(s, 10, 110)).toBeCloseTo(1);
    expect(rateAt(s, 60, 110)).toBeCloseTo(0.55);
    expect(rateAt(s, 110, 110)).toBeCloseTo(0.1);
    expect(rateAt({ ...s, decay: "constant" }, 80, 110)).toBe(1);
    expect(rateAt({ ...s, decay: "linear" }, 60, 110)).toBeCloseTo(0.55);
  });

  it("adds micro-batch gradients up to the gradient of the whole batch", () => {
    const p = start(BASE.shape, 1);
    const whole = batchGradient(BASE, p, 5).grad;
    const parts = batchGradient({ ...BASE, micro: 8 }, p, 5).grad;
    expect(Math.max(...whole.map((g, i) => Math.abs(g - parts[i]!)))).toBeLessThan(1e-12);
  });

  const full = train(BASE);
  it("learns more than letter frequencies", () => {
    expect(full.log[0]!.loss).toBeGreaterThan(3.3);
    expect(full.log.at(-1)!.val!).toBeLessThan(2.2);
  });

  it("continues exactly as before from a checkpoint with the optimizer state", () => {
    const a = new Run(BASE);
    while (a.at < 250) a.step();
    const b = new Run(BASE, a.save());
    while (!b.done) b.step();
    expect(b.log.map((x) => x.loss)).toEqual(full.log.map((x) => x.loss));
  });

  it("ends lower with a decaying schedule than with a constant one at a high peak", () => {
    const at = (decay: "constant" | "cosine") => train({ ...BASE, schedule: { ...BASE.schedule, peak: 0.03, decay } }).log.at(-1)!.val!;
    expect(at("cosine")).toBeLessThan(at("constant") - 0.1);
  });
});
