import { describe, expect, it } from "vitest";
import { mean, range, sum } from "../../../lib/math";
import { trainMixture, type Snapshot } from "./balance";
import { EXPERTS, loads, makeRouter, route, typical } from "./router";
import { MIXTRAL, PUBLISHED, stored, usedPerToken } from "./sizes";

describe("routing", () => {
  const router = makeRouter();
  it("sends a word to k experts and scales their shares to 1", () => {
    for (const k of range(EXPERTS).map((i) => i + 1)) {
      const { chances, picked } = route(router, "mother", k);
      expect(picked).toHaveLength(k);
      expect(sum(picked.map((p) => p.share))).toBeCloseTo(1);
      expect(Math.max(...chances)).toBe(chances[picked[0]!.expert]);
    }
  });
  it("sends similar words to the same expert", () => {
    const top = (w: string) => route(router, w, 1).picked[0]!.expert;
    expect(top("mother")).toBe(top("father"));
    expect(top("price")).not.toBe(top("mother"));
    expect(typical(router, 4)[top("mother")]).toContain("father");
  });
  it("gives an uneven load that evens out only when every expert is used", () => {
    const load = loads(router, 2);
    expect(sum(load)).toBeCloseTo(1);
    expect(Math.max(...load) / Math.min(...load)).toBeGreaterThan(3);
    loads(router, EXPERTS).forEach((l) => expect(l).toBeCloseTo(1 / EXPERTS));
  });
});

describe("training with a balancing loss", () => {
  const idle = (s: Snapshot) => s.load.filter((l) => l < 0.02).length;
  it("tells the story of the stage for the start it shows", () => {
    const [none, weak, strong] = [0, 0.3, 10].map((b) => trainMixture(b, 3).at(-1)!) as [Snapshot, Snapshot, Snapshot];
    expect(idle(none)).toBe(2);
    expect(idle(weak)).toBe(0);
    expect(Math.max(...strong.load) - Math.min(...strong.load)).toBeLessThan(0.04);
    expect(weak.error).toBeLessThan(none.error);
    expect(weak.error).toBeLessThan(strong.error);
  });
  it("has the averages over 12 starts that the page names", () => {
    const average = (b: number) => mean(range(12).map((s) => trainMixture(b, s + 1).at(-1)!.error));
    expect(average(0)).toBeCloseTo(0.26, 2);
    expect(average(0.3)).toBeCloseTo(0.19, 2);
    expect(average(10)).toBeCloseTo(0.39, 2);
  });
});

describe("sizes", () => {
  it("matches the published total of Mixtral 8x7B", () => {
    expect(stored(MIXTRAL)).toBe(46_702_792_704);
    const mixtral = PUBLISHED.find((p) => p.name === "Mixtral 8x7B")!;
    expect(stored(MIXTRAL) / 1e9).toBeCloseTo(mixtral.total, 1);
    expect(usedPerToken(MIXTRAL) / 1e9).toBeCloseTo(mixtral.active, 1);
  });
  it("adds only memory when there are more experts, apart from the router's scores", () => {
    const more = { ...MIXTRAL, experts: 16 };
    expect(stored(more) / stored(MIXTRAL)).toBeGreaterThan(1.9);
    expect(usedPerToken(more) / usedPerToken(MIXTRAL)).toBeCloseTo(1, 3);
  });
  it("lists the published models by year", () => {
    const years = PUBLISHED.map((p) => p.year);
    expect(years).toEqual([...years].sort());
  });
});
