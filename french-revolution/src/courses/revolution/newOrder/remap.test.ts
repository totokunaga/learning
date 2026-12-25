import { describe, expect, it } from "vitest";
import { projection } from "../../../geo/project";
import { FRANCE } from "../../../geo/views";
import { DEPARTMENTS_1790 } from "./france1790";
import { committeeGrid, departmentsOf, nameCounts, provinceHue, shadeOf, PROVINCE_IDS } from "./remap";

describe("provinces into departments", () => {
  it("splits Brittany into its five departments", () => {
    expect(departmentsOf("brittany").map((d) => DEPARTMENTS_1790[d].name.en).sort()).toEqual(
      ["Côtes-du-Nord", "Finistère", "Ille-et-Vilaine", "Loire-Inférieure", "Morbihan"],
    );
  });

  it("gives every department of a province a different shade", () => {
    for (const p of PROVINCE_IDS) {
      const shades = departmentsOf(p).map(shadeOf);
      expect(new Set(shades).size).toBe(shades.length);
      for (const s of shades) expect(s).toBeGreaterThanOrEqual(0), expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("gives neighbors in the table hues far apart", () => {
    for (let i = 1; i < PROVINCE_IDS.length; i++) {
      const gap = Math.abs(provinceHue(PROVINCE_IDS[i]!) - provinceHue(PROVINCE_IDS[i - 1]!));
      expect(Math.min(gap, 360 - gap)).toBeGreaterThan(60);
    }
  });

  it("counts every department once by what its name comes from", () => {
    const counts = nameCounts();
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(83);
    expect(counts.river).toBeGreaterThan(83 / 2);
  });
});

describe("the committee's grid", () => {
  const proj = projection(FRANCE);
  const paris = [2.35, 48.86] as const;
  const { d, side } = committeeGrid(proj, paris, 80);
  const xs = [...d.matchAll(/M([\d.]+) 0V/g)].map((m) => Number(m[1]));
  const ys = [...d.matchAll(/M0 ([\d.]+)H/g)].map((m) => Number(m[1]));

  it("draws squares 80 km a side, about 0.72 degrees of latitude", () => {
    expect(side / (proj.project([0, 48])[1] - proj.project([0, 49])[1])).toBeCloseTo(80 / 111.2, 3);
    for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBeCloseTo(side, 0);
    for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeCloseTo(side, 0);
  });

  it("puts Paris in the middle of a square", () => {
    const [px, py] = proj.project(paris);
    const left = Math.max(...xs.filter((x) => x < px)), top = Math.max(...ys.filter((y) => y < py));
    expect(px - left).toBeCloseTo(side / 2, 0);
    expect(py - top).toBeCloseTo(side / 2, 0);
  });

  it("covers the whole map", () => {
    expect(Math.min(...xs)).toBeLessThan(side);
    expect(Math.max(...xs)).toBeGreaterThan(proj.width - side);
    expect(Math.max(...ys)).toBeGreaterThan(proj.height - side);
  });
});
