import { describe, expect, it } from "vitest";
import { current, intrinsicCarriers, MATERIAL_IDS, type SemiconductorId } from "./materials";

const SEMICONDUCTORS: readonly SemiconductorId[] = ["germanium", "gaas", "silicon"];
const CELSIUS = Array.from({ length: 31 }, (_, i) => i * 5);
const kelvin = (celsius: number) => celsius + 273.15;

describe("intrinsic carriers", () => {
  it("returns the textbook values at 300 K", () => {
    expect(intrinsicCarriers("silicon", 300) / 1.0e10).toBeCloseTo(1, 9);
    expect(intrinsicCarriers("germanium", 300) / 2.0e13).toBeCloseTo(1, 9);
    expect(intrinsicCarriers("gaas", 300) / 2.1e6).toBeCloseTo(1, 9);
  });

  it("rises with temperature", () => {
    for (const id of SEMICONDUCTORS) {
      const values = CELSIUS.map((c) => intrinsicCarriers(id, kelvin(c)));
      values.slice(1).forEach((v, i) => expect(v, `${id} at ${CELSIUS[i + 1]} °C`).toBeGreaterThan(values[i]!));
    }
  });

  it("orders germanium above silicon above gallium arsenide at every temperature", () => {
    for (const c of CELSIUS) {
      expect(intrinsicCarriers("germanium", kelvin(c))).toBeGreaterThan(intrinsicCarriers("silicon", kelvin(c)));
      expect(intrinsicCarriers("silicon", kelvin(c))).toBeGreaterThan(intrinsicCarriers("gaas", kelvin(c)));
    }
  });

  it("puts germanium at 100 °C far above silicon at 100 °C", () => {
    expect(intrinsicCarriers("germanium", kelvin(100)) / intrinsicCarriers("silicon", kelvin(100))).toBeGreaterThan(100);
  });
});

describe("current through the material", () => {
  it("always flows in copper and never in glass, whatever the switch or temperature", () => {
    for (const c of CELSIUS) {
      for (const on of [false, true]) {
        expect(current("copper", on, c)).toBe(1);
        expect(current("glass", on, c)).toBe(0);
      }
    }
  });

  it("flows fully in every semiconductor when the switch is ON", () => {
    for (const id of SEMICONDUCTORS) for (const c of CELSIUS) expect(current(id, true, c)).toBe(1);
  });

  it("stays off in silicon and gallium arsenide up to 150 °C when the switch is OFF", () => {
    for (const c of CELSIUS) {
      expect(current("silicon", false, c)).toBe(0);
      expect(current("gaas", false, c)).toBe(0);
    }
  });

  it("leaks in germanium at chip temperatures when the switch is OFF, more as it heats", () => {
    expect(current("germanium", false, 25)).toBeLessThan(0.15);
    expect(current("germanium", false, 100)).toBeGreaterThan(0.4);
    const leaks = CELSIUS.map((c) => current("germanium", false, c));
    leaks.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(leaks[i]!));
  });

  it("stays between 0 and 1 for every material", () => {
    for (const id of MATERIAL_IDS)
      for (const c of CELSIUS)
        for (const on of [false, true]) {
          const value = current(id, on, c);
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        }
  });
});
