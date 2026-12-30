import { describe, expect, it } from "vitest";
import { EXAMPLE, FRESH, ORDER, START, WEIGHT_IDS, chain, lossWith, run, step, visit } from "./tiny";

describe("the tiny network", () => {
  it("gives the numbers that the page quotes", () => {
    const r = run(START, EXAMPLE);
    expect(r.value).toEqual({ h1: 2, h2: 1.5, y: -0.5, loss: 2.25 });
    expect(r.grad).toMatchObject({ y: -3, h1: -1.5, h2: 3, x2h1: -3, h1y: -6 });
  });
  it("finds the same gradient as nudging each weight", () => {
    const { grad } = run(START, EXAMPLE);
    for (const id of WEIGHT_IDS) {
      const h = 1e-6;
      expect(grad[id]).toBeCloseTo((lossWith(START, EXAMPLE, id, START[id] + h) - lossWith(START, EXAMPLE, id, START[id] - h)) / (2 * h), 5);
    }
  });
  it("sends no gradient to the weights of a neuron that ReLU switched off", () => {
    const { value, grad } = run(START, { x1: 2, x2: -2, target: 1 });
    expect(value.h2).toBe(0);
    expect(Math.abs(grad.x1h2) + Math.abs(grad.x2h2)).toBe(0);
  });
  it("lowers the loss with each step", () => {
    let w = START;
    for (let i = 0; i < 5; i++) {
      const next = step(w, EXAMPLE, 0.01);
      expect(run(next, EXAMPLE).value.loss).toBeLessThan(run(w, EXAMPLE).value.loss);
      w = next;
    }
  });
});

describe("running the network by hand", () => {
  it("refuses a neuron whose inputs are unknown, and says which", () => {
    const p = visit(visit(FRESH, "h1"), "y");
    expect(p.done).toEqual(["h1"]);
    expect(p.last?.missing).toEqual(["h2"]);
  });
  it("turns around at the loss, then finishes at the first layer", () => {
    const there = ORDER.forward.reduce(visit, FRESH);
    expect(there.pass).toBe("backward");
    expect(visit(there, "h1").last?.missing).toEqual(["y"]);
    expect(ORDER.backward.reduce(visit, there).done).toHaveLength(4);
  });
});

describe("a deep chain", () => {
  it("shrinks the first layer's gradient when the factor is under 1, and blows it up when over 1", () => {
    expect(chain(0.25, 20)[0]![1]).toBeLessThan(1e-11);
    expect(chain(1.5, 20)[0]![1]).toBeGreaterThan(1000);
    expect(chain(0.25, 20).at(-1)![1]).toBe(1);
  });
});
