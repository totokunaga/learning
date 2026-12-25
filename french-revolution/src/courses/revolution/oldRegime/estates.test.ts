import { describe, expect, it } from "vitest";
import { apportion, dotEstates, drawEstate, ESTIMATES } from "./estates";

describe("dots for the three estates", () => {
  it("always adds up to the number of dots", () => {
    for (const total of [100, 280, 1000]) {
      const d = apportion({ clergy: 130_000, nobility: 120_000, third: 27_750_000 }, total);
      expect(d.clergy + d.nobility + d.third).toBe(total);
    }
  });

  it("gives a tiny group one dot rather than none", () => {
    expect(apportion({ clergy: 100, nobility: 100, third: 1_000_000 }, 100)).toEqual({ clergy: 1, nobility: 1, third: 98 });
  });

  it("splits in proportion when the numbers divide evenly", () => {
    expect(apportion({ a: 1, b: 3 }, 8)).toEqual({ a: 2, b: 6 });
  });

  it("lists the dots clergy first and the Third Estate last", () => {
    expect(dotEstates({ clergy: 1, nobility: 2, third: 3 })).toEqual(["clergy", "nobility", "nobility", "third", "third", "third"]);
  });
});

describe("the estimates", () => {
  it("keep the two privileged orders under 2% of the people in every count", () => {
    for (const e of ESTIMATES) {
      const total = e.people.clergy + e.people.nobility + e.people.third;
      expect((e.people.clergy + e.people.nobility) / total).toBeLessThan(0.02);
    }
  });

  it("give Sieyès's own total of fewer than 200,000 privileged", () => {
    const s = ESTIMATES.find((e) => e.id === "sieyes")!.people;
    expect(s.clergy + s.nobility).toBe(190_400);
  });

  it("draw a person in proportion to the size of each estate", () => {
    const p = { clergy: 1, nobility: 1, third: 98 };
    expect(drawEstate(p, 0)).toBe("clergy");
    expect(drawEstate(p, 0.015)).toBe("nobility");
    expect(drawEstate(p, 0.02)).toBe("third");
    expect(drawEstate(p, 0.999)).toBe("third");
  });
});
