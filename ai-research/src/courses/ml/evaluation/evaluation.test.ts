import { describe, expect, it } from "vitest";
import { range } from "../../../lib/math";
import { EXAMPLES, FOLDS, TOP_DEGREE, evaluate, testError, verdict } from "./curves";
import { trainWithLeak } from "./leak";
import { BINS, MAILBOX, count, scores } from "./threshold";

const lowest = (error: (degree: number) => number) => range(TOP_DEGREE + 1).reduce((best, d) => (error(d) < error(best) ? d : best));

describe("raising the degree", () => {
  it("holds out four different points in each fifth", () => {
    expect(range(FOLDS).map((f) => EXAMPLES.filter((e) => e.fold === f).length)).toEqual([4, 4, 4, 4, 4]);
  });
  it("never raises the training error, but the validation error falls and then climbs", () => {
    const runs = range(TOP_DEGREE + 1).map((d) => evaluate(d, 0, 0));
    for (let d = 1; d <= TOP_DEGREE; d++) expect(runs[d]!.train).toBeLessThanOrEqual(runs[d - 1]!.train + 1e-6);
    expect(runs[4]!.validation).toBeLessThan(0.6 * runs[0]!.validation);
    expect(runs[TOP_DEGREE]!.validation).toBeGreaterThan(3 * runs[4]!.validation);
  });
  it("makes the fifths disagree about the best degree, and their average picks one that also does well on the test set", () => {
    const picks = range(FOLDS).map((f) => lowest((d) => evaluate(d, 0, f).validation));
    expect(new Set(picks).size).toBeGreaterThan(2);
    const chosen = lowest((d) => evaluate(d, 0, "all").validation);
    expect(testError(chosen, 0)).toBeLessThan(1.1 * Math.min(...range(TOP_DEGREE + 1).map((d) => testError(d, 0))));
  });
  it("lets regularization calm the most flexible curve", () => {
    expect(evaluate(TOP_DEGREE, 0.3, "all").validation).toBeLessThan(0.3 * evaluate(TOP_DEGREE, 0, "all").validation);
    expect(testError(TOP_DEGREE, 0.3)).toBeLessThan(0.4 * testError(TOP_DEGREE, 0));
  });
  it("names each situation", () => {
    expect(verdict(1, 0, 0)).toBe("simple");
    expect(verdict(4, 0, 0)).toBe("good");
    expect(verdict(4, 0, "all")).toBe("good");
    expect(verdict(TOP_DEGREE, 0, 0)).toBe("wild");
    expect(verdict(TOP_DEGREE, 0, 2)).toBe("lucky");
    expect(verdict(3, 0, 3)).toBe("unlucky");
    expect(verdict(TOP_DEGREE, 30, 0)).toBe("simple");
  });
  it("never calls a curve overfitted when its held-out points fit about as well as its training points", () => {
    for (const held of [...range(FOLDS), "all" as const])
      for (const lambda of [0, 0.01, 0.3, 1, 3])
        for (let d = 0; d <= TOP_DEGREE; d++) {
          const r = evaluate(d, lambda, held);
          if (r.validation < 1.2 * r.train) expect(verdict(d, lambda, held)).not.toBe("wild");
        }
  });
  it("calls one fifth good or unlucky only when all five fifths in turn call the setting good, and lucky only when they call it wild", () => {
    for (const held of range(FOLDS))
      for (const lambda of [0, 0.001, 0.01, 0.1, 0.3, 1, 3, 10, 30])
        for (let d = 0; d <= TOP_DEGREE; d++) {
          const [one, all] = [verdict(d, lambda, held), verdict(d, lambda, "all")];
          if (one === "good" || one === "unlucky") expect(all).toBe("good");
          if (one === "lucky" || one === "wild") expect(all).toBe("wild");
          if (one === "simple") expect(all).toBe("simple");
        }
    expect(verdict(10, 0.01, 1)).toBe("lucky");
  });
});

describe("moving the threshold", () => {
  const at = (id: keyof typeof MAILBOX, from: number) => scores(count(MAILBOX[id], from));
  it("flags everything at the bottom and nothing at the top", () => {
    expect(at("half", 0)).toEqual({ accuracy: 0.5, precision: 0.5, recall: 1 });
    expect(at("half", BINS)).toEqual({ accuracy: 0.5, precision: null, recall: 0 });
  });
  it("gives 95% accuracy to a filter that catches nothing when spam is rare", () => {
    expect(at("rare", BINS)).toEqual({ accuracy: 0.95, precision: null, recall: 0 });
  });
  it("loses recall and gains precision as the threshold rises", () => {
    expect(at("half", 16).recall).toBeGreaterThan(at("half", 26).recall);
    expect(at("half", 16).precision!).toBeLessThan(at("half", 26).precision!);
  });
  it("costs far more precision to catch the same share when spam is rare", () => {
    const catching = (id: keyof typeof MAILBOX) => Math.max(...range(BINS).filter((b) => at(id, b).recall >= 0.9));
    expect(at("half", catching("half")).precision!).toBeGreaterThan(0.8);
    expect(at("rare", catching("rare")).precision!).toBeLessThan(0.5);
  });
});

describe("leaked benchmark questions", () => {
  const none = trainWithLeak(0);
  const all = trainWithLeak(100);
  it("scores both models honestly when nothing leaked", () => {
    for (const id of ["memorizer", "line"] as const) expect(Math.abs(none[id].benchmark - none[id].fresh)).toBeLessThan(0.02);
    expect(none.line.benchmark).toBeGreaterThan(none.memorizer.benchmark);
  });
  it("puts the memorizer on top of the benchmark although it stays worse on new questions", () => {
    expect(all.memorizer.benchmark).toBe(1);
    expect(all.memorizer.benchmark).toBeGreaterThan(all.line.benchmark);
    expect(all.memorizer.fresh).toBeLessThan(all.line.fresh - 0.05);
    expect(Math.abs(all.memorizer.fresh - none.memorizer.fresh)).toBeLessThan(0.03);
  });
});
