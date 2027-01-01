import { describe, expect, it } from "vitest";
import { CURVES, descend } from "./descent";
import { BATCHES, BEST, EXAMPLES, gradientOf, lossOf, PASSES, train } from "./noisy";
import { GROUNDS, race, RATES, RULES, towardSaddle } from "./race";

describe("one parameter", () => {
  it("has slopes that match a tiny step, and zero slope at each minimum", () => {
    for (const c of Object.values(CURVES)) {
      for (const x of [-2.5, -0.3, 1.2]) expect(c.slope(x)).toBeCloseTo((c.loss(x + 1e-5) - c.loss(x - 1e-5)) / 2e-5, 4);
      for (const m of c.minima) expect(Math.abs(c.slope(m))).toBeLessThan(0.001);
    }
  });
  it("creeps with a tiny rate, arrives with a good one, and flies off above 2", () => {
    expect(descend("bowl", 3, 0.02).ending).toBe("slow");
    expect(descend("bowl", 3, 0.5).ending).toBe("best");
    expect(descend("bowl", 3, 1).path[1]!.x).toBe(0);
    expect(descend("bowl", 3, 1.98).ending).toBe("bouncing");
    expect(descend("bowl", 3, 1.9).ending).toBe("bouncing");
    expect(descend("bowl", 3, 2.1).ending).toBe("diverged");
  });
  it("ends in whichever valley it starts above, when the steps are small", () => {
    expect(descend("valleys", 3, 0.1).ending).toBe("local");
    expect(descend("valleys", -3, 0.1).ending).toBe("best");
  });
});

describe("batches", () => {
  it("reads the same number of examples whatever the batch size", () => {
    for (const b of BATCHES) expect(train(b, 1).at(-1)!.read).toBe(EXAMPLES.length * PASSES);
  });
  it("gives batch gradients that average to the full gradient", () => {
    const line = [0.2, 0.9] as const;
    const full = gradientOf(line, EXAMPLES);
    const singles = EXAMPLES.map((e) => gradientOf(line, [e]));
    for (const i of [0, 1] as const) expect(singles.reduce((s, g) => s + g[i], 0) / singles.length).toBeCloseTo(full[i]);
  });
  it("gets much lower with small batches for the same reading", () => {
    for (const seed of [1, 2, 3, 4]) {
      const end = (b: 1 | 8 | 64) => train(b, seed).at(-1)!.loss;
      expect(end(8)).toBeLessThan(end(64) / 2);
      expect(end(1)).toBeLessThan(end(64) / 2);
    }
  });
  it("goes down at every step only when it uses all examples", () => {
    const rises = (b: 1 | 64) => train(b, 1).filter((m, i, all) => i > 0 && m.loss > all[i - 1]!.loss).length;
    expect(rises(64)).toBe(0);
    expect(rises(1)).toBeGreaterThan(10);
  });
  it("has no slope left at the best line", () => {
    for (const g of gradientOf(BEST, EXAMPLES)) expect(g).toBeCloseTo(0, 9);
  });
  it("measures the loss as the average squared miss", () => expect(lossOf([0, 0], [[1, 2], [1, 4]])).toBe(10));
});

describe("race", () => {
  it("has gradients that match a tiny step", () => {
    const e = 1e-5;
    for (const g of Object.values(GROUNDS))
      for (const [x, y] of [[1.2, -0.7], [-2, 1.5]] as const) {
        const [gx, gy] = g.gradient(x, y);
        expect(gx).toBeCloseTo((g.loss(x + e, y) - g.loss(x - e, y)) / (2 * e), 4);
        expect(gy).toBeCloseTo((g.loss(x, y + e) - g.loss(x, y - e)) / (2 * e), 4);
      }
  });
  it("makes Adam's first step as long as its rate, however small the gradient is", () => {
    const { step } = RULES.adam([1e-4, -50], { m: [0, 0], v: [0, 0], t: 0 }, 0.25);
    expect(step[0]).toBeCloseTo(0.25, 3);
    expect(step[1]).toBeCloseTo(-0.25, 3);
  });
  it("makes momentum speed up when the gradient keeps its direction", () => {
    let memory = { m: [0, 0], v: [0, 0], t: 0 } as Parameters<typeof RULES.momentum>[1];
    const steps = Array.from({ length: 40 }, () => {
      const out = RULES.momentum([1, 0], memory, RATES.momentum);
      memory = out.memory;
      return out.step[0];
    });
    expect(steps.at(-1)! / steps[0]!).toBeGreaterThan(9);
  });
  it("says the default saddle start heads for the saddle point, and a dragged start may not", () => {
    expect(towardSaddle(GROUNDS.saddle.start)).toBe(true);
    expect(towardSaddle([-3, 1])).toBe(false);
    expect(race("saddle", "sgd", [-3, 1], 1).path.at(-1)![1]).toBeGreaterThan(1.5);
  });
  it("keeps every racer at a saddle point when it starts exactly on the ridge", () => {
    for (const id of ["sgd", "momentum", "adam"] as const) expect(race("saddle", id, [-3, 0], 1).path.at(-1)![1]).toBe(0);
  });
  it("lets momentum and Adam leave the saddle before SGD, at the starting rates", () => {
    const at = (id: "sgd" | "momentum" | "adam") => race("saddle", id, GROUNDS.saddle.start, 1).arrived!;
    expect(at("adam")).toBeLessThan(at("momentum"));
    expect(at("momentum")).toBeLessThan(at("sgd"));
  });
  it("lets SGD catch up in the ravine when the rates double", () => {
    expect(race("ravine", "sgd", GROUNDS.ravine.start, 1).arrived).toBeNull();
    expect(race("ravine", "sgd", GROUNDS.ravine.start, 2).arrived).toBeLessThan(50);
  });
  it("throws SGD out of the ravine when all rates grow, but not Adam", () => {
    expect(race("ravine", "sgd", GROUNDS.ravine.start, 4).losses.at(-1)).toBeGreaterThan(1000);
    expect(race("ravine", "adam", GROUNDS.ravine.start, 4).losses.at(-1)).toBeLessThan(5);
  });
});

describe("curvature", () => {
  /** Plain gradient descent on the narrow valley, from its usual start, at one fixed rate. */
  const walk = (rate: number, steps = 200) => {
    let [x, y] = GROUNDS.ravine.start;
    for (let k = 0; k < steps; k++) {
      const [gx, gy] = GROUNDS.ravine.gradient(x, y);
      [x, y] = [x - rate * gx, y - rate * gy];
    }
    return [x, y] as const;
  };
  it("has second derivatives of 0.1 along the narrow valley and 6 across it", () => {
    const e = 1e-3;
    const second = (f: (t: number) => number) => (f(e) - 2 * f(0) + f(-e)) / e ** 2;
    expect(second((t) => GROUNDS.ravine.loss(t, 0))).toBeCloseTo(0.1, 4);
    expect(second((t) => GROUNDS.ravine.loss(0, t))).toBeCloseTo(6, 4);
  });
  it("diverges across the valley just above a rate of 2/6, and not just below", () => {
    expect(Math.abs(walk(2 / 6 - 0.01)[1])).toBeLessThan(0.01);
    expect(Math.abs(walk(2 / 6 + 0.01)[1])).toBeGreaterThan(100);
  });
  it("closes only about 3% of the distance along the floor per step at that rate", () => {
    const [x] = walk(2 / 6 - 0.01, 1);
    expect(1 - x / GROUNDS.ravine.start[0]).toBeCloseTo(0.032, 3);
  });
});
