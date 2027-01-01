import { describe, expect, it } from "vitest";
import { linspace, mean, rng } from "../../../lib/math";
import { WAITS, density, dip, draw, peaks, shape } from "./density";
import { BAD_START, DATASETS, advance, begin, bestCost, cost, finish, glideToEnd, randomStart, territory } from "./kmeans";
import { CENTERED, kept, principalAngle } from "./pca";

describe("k-means", () => {
  const d = DATASETS.groups;
  it("never raises the average squared distance", () => {
    let s = advance(randomStart(d, 4, rng(3)), d);
    let last = cost(s, d)!;
    while (s.next !== "done") {
      s = advance(s, d);
      expect(cost(s, d)!).toBeLessThanOrEqual(last + 1e-9);
      last = cost(s, d)!;
    }
  });
  it("finds the four groups from good starts and gets stuck from the page's first start", () => {
    const good = finish(begin([[2, 7], [5, 8], [8, 3], [3, 3]]), d);
    expect(cost(good, d)).toBeCloseTo(bestCost(d, 4));
    const bad = finish(begin(BAD_START), d);
    expect(cost(bad, d)!).toBeGreaterThan(bestCost(d, 4) * 2);
  });
  it("splits the geyser's eruptions into short and long ones", () => {
    const s = finish(randomStart(DATASETS.geyser, 2, rng(1)), DATASETS.geyser);
    const lengths = s.centers.map((c) => c[0]).sort();
    expect(lengths[0]).toBeCloseTo(2.1, 1);
    expect(lengths[1]).toBeCloseTo(4.3, 1);
  });
  it("always gets closer with more centers", () => {
    const costs = [1, 2, 3, 4, 5].map((k) => bestCost(d, k));
    expect(costs).toEqual([...costs].sort((a, b) => b - a));
  });
  it("ends the animation where the algorithm ends", () => {
    const start = randomStart(d, 3, rng(9));
    expect(glideToEnd(start, d).at(-1)).toEqual(finish(start, d));
  });
  it("gives each center the area closest to it", () => {
    const centers = [[2.5, 5], [7.5, 5]] as const;
    const xs = territory(0, centers, d).map((p) => p[0]);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([0, 5]);
  });
});

describe("PCA", () => {
  it("finds the angle that keeps the most variance, better than every whole degree", () => {
    const best = principalAngle(CENTERED);
    expect(best).toBeCloseTo(41.4, 1);
    for (let a = 0; a < 180; a++) expect(kept(CENTERED, a)).toBeLessThanOrEqual(kept(CENTERED, best));
    expect(kept(CENTERED, best)).toBeCloseTo(0.88, 2);
  });
  it("keeps the largest eigenvalue of the covariance matrix as the variance on the best axis", () => {
    const avg = (f: (p: readonly [number, number]) => number) => CENTERED.reduce((s, p) => s + f(p), 0) / CENTERED.length;
    const [xx, yy, xy] = [avg(([x]) => x * x), avg(([, y]) => y * y), avg(([x, y]) => x * y)];
    const largest = (xx + yy) / 2 + Math.sqrt(((xx - yy) / 2) ** 2 + xy ** 2);
    expect(kept(CENTERED, principalAngle(CENTERED))).toBeCloseTo(largest / (xx + yy), 10);
    const deg = (principalAngle(CENTERED) * Math.PI) / 180;
    const [u, v] = [Math.cos(deg), Math.sin(deg)];
    expect(xx * u + xy * v).toBeCloseTo(largest * u, 10);
    expect(xy * u + yy * v).toBeCloseTo(largest * v, 10);
  });
  it("puts the worst angle at a right angle to the best", () => {
    const best = principalAngle(CENTERED);
    expect(kept(CENTERED, best) + kept(CENTERED, best + 90)).toBeCloseTo(1);
  });
});

describe("density", () => {
  it("has an area of 1 at any width", () => {
    for (const width of [1, 4, 12]) expect(mean(linspace(-50, 200, 5001).map((x) => density(x, width))) * 250).toBeCloseTo(1, 2);
  });
  it("shows many peaks when narrow, the geyser's two when medium, and one when wide", () => {
    expect(peaks(1)).toBeGreaterThan(2);
    expect(peaks(5)).toBe(2);
    expect(peaks(12)).toBe(1);
  });
  it("starts to fill the gap near 65 minutes while it still shows two peaks", () => {
    expect(dip(4)).toBeLessThan(0.4);
    expect(peaks(8)).toBe(2);
    expect(dip(8)).toBeGreaterThan(0.4);
    expect(density(65, 8)).toBeGreaterThan(density(50, 8));
    expect([1, 4, 8, 12].map(shape)).toEqual(["spiky", "two", "filling", "one"]);
  });
  it("draws new waits that average out like the observed ones", () => {
    expect(mean(draw(4000, 4, rng(2)))).toBeCloseTo(mean(WAITS), -0.5);
  });
});
