import { describe, expect, it } from "vitest";
import { series } from "../shared/availability";
import { percentText } from "../shared/format";
import { cascade, downAt, singlePointsOfFailure } from "../outages/cascade";
import { seeded, trip } from "./chain";
import { PARTS, SITE } from "./site";

describe("a request through parts in series", () => {
  it("passes when every part is up, and stops at the first part that is down", () => {
    expect(trip([0.99, 0.99, 0.99], () => 0)).toBeNull();
    const rolls = [0.5, 0.995, 0.1];
    expect(trip([0.99, 0.99, 0.99], () => rolls.shift()!)).toBe(1);
  });

  it("the quiz's three 99% services give about 97%", () => {
    expect(percentText(series([0.99, 0.99, 0.99]))).toBe("97%");
  });

  it("over many requests, the share that gets through matches the product of the parts", () => {
    const parts = [0.95, 0.9, 0.99, 0.95];
    const rand = seeded(42);
    const n = 200_000;
    let passed = 0;
    for (let i = 0; i < n; i++) if (trip(parts, rand) === null) passed++;
    expect(passed / n).toBeCloseTo(series(parts), 2);
  });

  it("adding a part never raises the total", () => {
    let parts: number[] = [];
    for (const a of [0.999, 0.9, 0.99, 1, 0.95]) {
      const before = series(parts);
      parts = [...parts, a];
      expect(series(parts)).toBeLessThanOrEqual(before);
    }
  });
});

describe("the website with two web servers", () => {
  it("works when nothing is broken", () => {
    expect(cascade(SITE, [])).toEqual([]);
  });

  it("survives losing one web server, but not both", () => {
    expect(downAt(SITE, ["web-a"]).has("site")).toBe(false);
    expect(downAt(SITE, ["web-a", "web-b"]).has("site")).toBe(true);
  });

  it("a database failure reaches the users in three waves: web servers, then the load balancer, then the site", () => {
    expect(cascade(SITE, ["db"])).toEqual([["db"], ["web-a", "web-b"], ["lb"], ["site"]]);
  });

  it("has four single points of failure, and the web servers are not among them", () => {
    const spofs = singlePointsOfFailure(SITE, "site");
    expect([...spofs].sort()).toEqual(["db", "dns", "lb", "power"]);
    expect(PARTS.filter((p) => !spofs.includes(p))).toEqual(["web-a", "web-b"]);
  });
});
