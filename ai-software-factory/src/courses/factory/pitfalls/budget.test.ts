import { describe, expect, it } from "vitest";
import { allOf, finishedBy, gainOf, MAX_CAP, outcome, type Budget } from "./budget";

const start: Budget = { chance: 0.5, cost: 10, cap: 3, stuck: 0 };

describe("retry budget", () => {
  it("finishes 87.5% of orders for $17.50 each at the starting settings", () => {
    const o = outcome(start);
    expect(o.finished).toBeCloseTo(0.875);
    expect(o.costPerOrder).toBeCloseTo(17.5);
    expect(o.costPerFinished).toBeCloseTo(20);
  });

  it("agrees with playing out every order by hand", () => {
    const b: Budget = { chance: 0.3, cost: 7, cap: 4, stuck: 0.2 };
    let [cost, finished] = [b.stuck * b.cap * b.cost, 0];
    for (let n = 1; n <= b.cap; n++) {
      const passHere = 0.8 * 0.7 ** (n - 1) * 0.3;
      finished += passHere;
      cost += passHere * n * b.cost;
    }
    cost += 0.8 * 0.7 ** b.cap * b.cap * b.cost;
    expect(outcome(b).finished).toBeCloseTo(finished);
    expect(outcome(b).costPerOrder).toBeCloseTo(cost);
  });

  it("gains less from each retry than from the one before", () => {
    for (let n = 2; n <= MAX_CAP; n++) expect(gainOf(start, n)).toBeLessThan(gainOf(start, n - 1));
  });

  it("raises the cost of a finished order with a higher cap only when some orders are stuck", () => {
    const at = (cap: number, stuck: number) => outcome({ ...start, cap, stuck }).costPerFinished;
    expect(at(10, 0)).toBeCloseTo(at(3, 0));
    expect(at(3, 0.2)).toBeCloseTo(28.57, 2);
    expect(at(10, 0.2)).toBeCloseTo(45.02, 2);
    expect(finishedBy({ ...start, stuck: 0.2 }, 1000)).toBeCloseTo(0.8);
  });

  it("supports the lesson's claim that 60 good changes in a row can happen about 5% of the time when 1 in 20 is bad", () => {
    expect(allOf(0.95, 60)).toBeCloseTo(0.046, 3);
  });
});
