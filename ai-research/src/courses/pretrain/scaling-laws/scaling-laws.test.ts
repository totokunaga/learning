import { describe, expect, it } from "vitest";
import { crossing, expected, measured, SIZES, tokenRight } from "./emergence";
import { fitFloor, fitLine, predict } from "./fit";
import { LADDERS, measure, SMALL, whyMissed } from "./ladder";

describe("fitting a law", () => {
  it("a straight line recovers an exact power law", () => {
    const pts = [100, 1000, 10_000].map((x) => [x, 5 * x ** -0.1] as const);
    const f = fitLine(pts);
    expect(f.alpha).toBeCloseTo(0.1, 10);
    expect(f.a).toBeCloseTo(5, 8);
  });

  it("a line above a floor recovers the floor", () => {
    const pts = [100, 300, 1000, 3000, 10_000, 30_000].map((x) => [x, 1.7 + 20 * x ** -0.5] as const);
    const f = fitFloor(pts);
    expect(f.E).toBeGreaterThan(1.6);
    expect(f.E).toBeLessThan(1.71);
    expect(predict(f, 1e6)).toBeCloseTo(1.7 + 20 * 1e-3, 1);
  });
});

describe("the ladders of real runs", () => {
  const size = LADDERS.size.map((r) => [r.x, measure(r)] as const);
  const data = LADDERS.data.map((r) => [r.x, measure(r)] as const);

  it("every larger run ends with a lower loss", () => {
    for (const pts of [size, data]) for (let i = 1; i < pts.length; i++) expect(pts[i]![1]).toBeLessThan(pts[i - 1]![1]);
  });

  it("a straight line through the small models promises far too much", () => {
    const f = fitLine(size.slice(0, SMALL));
    expect(predict(f, size.at(-1)![0])).toBeLessThan(size.at(-1)![1] - 0.15);
  });

  it("a floor fitted to five models predicts the largest within 0.03", () => {
    const f = fitFloor(size.slice(0, 5));
    expect(Math.abs(predict(f, size.at(-1)![0]) - size.at(-1)![1])).toBeLessThan(0.03);
  });

  it("explains every miss the stage can show with the reason that fits its direction", () => {
    const why = (axis: "size" | "data", kind: "line" | "floor", k: number) => {
      const pts = axis === "size" ? size : data;
      const fit = kind === "line" ? fitLine(pts.slice(0, k)) : fitFloor(pts.slice(0, k));
      return whyMissed(axis, kind, predict(fit, pts.at(-1)![0]) - pts.at(-1)![1]);
    };
    const all = (axis: "size" | "data", kind: "line" | "floor") => [3, 4, 5, 6, 7].map((k) => why(axis, kind, k));
    expect(all("size", "line")).toEqual(["bend", "bend", "bend", "bend", "bend"]);
    expect(all("size", "floor")).toEqual(["fewPoints", "fewPoints", "close", "close", "close"]);
    expect(all("data", "line")).toEqual(["dataLimit", "dataLimit", "dataLimit", "dataLimit", "dataLimit"]);
    expect(all("data", "floor")).toEqual(["fewPoints", "dataLimit", "dataLimit", "dataLimit", "dataLimit"]);
  });

  it("on the data ladder, no fit to the small runs sees the bend", () => {
    for (const k of [SMALL, 5, 6]) {
      for (const f of [fitLine(data.slice(0, k)), fitFloor(data.slice(0, k))]) expect(predict(f, data.at(-1)![0])).toBeLessThan(data.at(-1)![1] - 0.05);
    }
  });
});

describe("emergence from the way a task is scored", () => {
  it("the chance per token rises smoothly with size", () => {
    for (let i = 1; i < SIZES.length; i++) expect(tokenRight(SIZES[i]!)).toBeGreaterThan(tokenRight(SIZES[i - 1]!));
    expect(tokenRight(1e7)).toBeGreaterThan(0.1);
  });

  it("exact match on 10 tokens stays near 0 for the small half, then rises past 50%", () => {
    expect(expected("exact", 1e8, 10)).toBeLessThan(0.001);
    expect(expected("exact", 1e12, 10)).toBeGreaterThan(0.5);
    expect(crossing("exact", 10, 0.5)).toBeGreaterThan(1e10);
  });

  it("a test of 100 questions reads the small models as 0, and 10,000 questions sees more of them", () => {
    const zeros = (q: number) => measured("exact", 10, q).filter(([, s]) => s === 0).length;
    expect(zeros(100)).toBeGreaterThanOrEqual(3);
    expect(zeros(10_000)).toBeLessThan(zeros(100));
  });

  it("measured scores stay close to the expected ones", () => {
    for (const [n, s] of measured("tokens", 10, 10_000)) expect(Math.abs(s - expected("tokens", n, 10))).toBeLessThan(0.02);
  });
});
