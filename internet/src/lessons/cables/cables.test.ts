import { describe, expect, it } from "vitest";
import { criticalAngleDeg, maxAxisAngleDeg, reflectance, refractDeg, speedInGlassKmPerS, trace } from "./optics";
import { bitsOf, byteOf, lightLeft, receive } from "./pulses";
import { greatCircleKm, greatCirclePath, travelMs, CITY_IDS, MAP_NORTH, MAP_SOUTH, ROUTES } from "./latency";

describe("total internal reflection", () => {
  it("traps light within 6.7° of the axis for a 1.47 core in 1.46 cladding", () => {
    expect(criticalAngleDeg()).toBeCloseTo(83.3, 1);
    expect(maxAxisAngleDeg()).toBeCloseTo(6.7, 1);
  });

  it("follows Snell's law below the critical angle and reflects everything above it", () => {
    expect(refractDeg(30)).toBeCloseTo((Math.asin((1.47 / 1.46) * 0.5) * 180) / Math.PI, 6);
    expect(refractDeg(85)).toBeNull();
    expect(reflectance(85)).toBe(1);
  });

  it("keeps all the light at 5° and loses almost all of it at 10°", () => {
    const kept = trace(5, 2000, 30);
    expect(kept.length).toBeGreaterThan(2);
    expect(kept.at(-1)!.left).toBe(1);
    const leaky = trace(10, 2000, 30);
    expect(leaky[0]!.left).toBeLessThan(0.05);
    expect(leaky.at(-1)!.left).toBeLessThan(1e-6);
  });

  it("accounts for every bit of light: what is left plus what escaped is 1", () => {
    const b = trace(8, 3000, 30);
    expect(b.at(-1)!.left + b.reduce((s, x) => s + x.lost, 0)).toBeCloseTo(1, 9);
  });

  it("moves light through glass at about 200,000 km/s", () => {
    expect(speedInGlassKmPerS()).toBeGreaterThan(200_000);
    expect(speedInGlassKmPerS()).toBeLessThan(205_000);
  });
});

describe("light pulses", () => {
  it("turns a letter into 8 pulses and back", () => {
    const g = "G".charCodeAt(0);
    expect(bitsOf(g)).toEqual([0, 1, 0, 0, 0, 1, 1, 1]);
    expect(byteOf(bitsOf(g))).toBe(g);
  });

  it("loses 20 dB, which is 99% of the light, in 100 km", () => {
    expect(lightLeft(100, 0)).toBeCloseTo(0.01, 6);
    expect(lightLeft(50, 0)).toBeCloseTo(0.1, 6);
  });

  it("reads the letter up to 100 km, then sees only darkness unless an amplifier helps", () => {
    const bits = bitsOf("G".charCodeAt(0));
    expect(receive(bits, lightLeft(100, 0))).toEqual(bits);
    expect(receive(bits, lightLeft(150, 0))).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(receive(bits, lightLeft(150, 1))).toEqual(bits);
    expect(receive(bits, lightLeft(400, 3))).toEqual(bits);
  });
});

describe("latency", () => {
  it("matches published great-circle distances within 1%", () => {
    expect(greatCircleKm("london", "newYork")).toBeGreaterThan(5570 * 0.99);
    expect(greatCircleKm("london", "newYork")).toBeLessThan(5570 * 1.01);
    expect(greatCircleKm("tokyo", "losAngeles")).toBeGreaterThan(8815 * 0.99);
    expect(greatCircleKm("tokyo", "losAngeles")).toBeLessThan(8815 * 1.01);
  });

  it("answers the quiz: 10,000 km of fiber takes 50 ms one way", () => {
    expect(travelMs(10_000)).toBe(50);
  });

  it("draws the Tokyo to Los Angeles route across the Pacific without jumping the map's edge", () => {
    const path = greatCirclePath("tokyo", "losAngeles");
    for (let k = 1; k < path.length; k++) expect(Math.abs(path[k]!.lon - path[k - 1]!.lon)).toBeLessThan(10);
    expect(path.at(-1)!.lon).toBeCloseTo(-118.2437 + 360, 3);
    expect(Math.max(...path.map((p) => p.lat))).toBeGreaterThan(45);
  });

  it("keeps every route the student can pick on the map", () => {
    for (const r of ROUTES)
      for (const p of greatCirclePath(r.from, r.to)) {
        expect(p.lat).toBeLessThan(MAP_NORTH);
        expect(p.lat).toBeGreaterThan(MAP_SOUTH);
      }
  });

  it("puts Tokyo and Osaka about 400 km apart, 2 ms through fiber", () => {
    expect(greatCircleKm("tokyo", "osaka")).toBeGreaterThan(390);
    expect(greatCircleKm("tokyo", "osaka")).toBeLessThan(410);
    expect(travelMs(greatCircleKm("tokyo", "osaka"))).toBeCloseTo(2, 0);
  });

  it("is symmetric for every pair of cities", () => {
    for (const a of CITY_IDS) for (const b of CITY_IDS) expect(greatCircleKm(a, b)).toBeCloseTo(greatCircleKm(b, a), 6);
  });
});
