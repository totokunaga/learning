import { describe, expect, it } from "vitest";
import {
  CAPS,
  DIES,
  LID_CAVITY,
  LID_OUTLINE,
  LID_SKIRT,
  PACKAGE_MM,
  PADS,
  PARTS,
  SEALANT,
  Z,
  insidePolygon,
  insideRect,
  liftOf,
  rectSize,
  type Rect,
} from "./chip3d";

const corners = (r: Rect) => [
  { x: r.x0, y: r.y0 },
  { x: r.x1, y: r.y0 },
  { x: r.x0, y: r.y1 },
  { x: r.x1, y: r.y1 },
];
const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

describe("AM5 package model", () => {
  it("has the socket's 1,718 contact pads, inside the package and never touching", () => {
    expect(PADS).toHaveLength(1718);
    for (const p of PADS) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(PACKAGE_MM);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(PACKAGE_MM);
    }
    let nearest = Infinity;
    PADS.forEach((p, i) => {
      for (let j = i + 1; j < PADS.length; j++) nearest = Math.min(nearest, Math.hypot(p.x - PADS[j]!.x, p.y - PADS[j]!.y));
    });
    expect(nearest).toBeGreaterThan(0.8);
  });

  it("has two core dies and one I/O die at their measured sizes, side by side inside the lid's cavity", () => {
    const sizeOf = (part: "ccd" | "iod") => DIES.filter((d) => d.part === part).map((d) => rectSize(d.rect));
    expect(sizeOf("ccd")).toHaveLength(2);
    for (const { w, d } of sizeOf("ccd")) {
      expect(w).toBeCloseTo(10.37, 0);
      expect(d).toBeCloseTo(6.71, 0);
    }
    const [iod] = sizeOf("iod");
    expect(iod?.w).toBeCloseTo(12.54, 0);
    expect(iod?.d).toBeCloseTo(9.65, 0);
    DIES.forEach((a, i) => {
      for (const c of corners(a.rect)) expect(insideRect(c, LID_CAVITY)).toBe(true);
      DIES.slice(i + 1).forEach((b) => expect(overlaps(a.rect, b.rect)).toBe(false));
    });
  });

  it("has a lid with two notches on each side, where the capacitors poke out", () => {
    expect(insidePolygon({ x: 13, y: 3 }, LID_OUTLINE)).toBe(false);
    expect(insidePolygon({ x: 20, y: 3 }, LID_OUTLINE)).toBe(true);
    expect(insidePolygon({ x: 3, y: 12 }, LID_OUTLINE)).toBe(false);
    expect(insidePolygon({ x: 3, y: 20 }, LID_OUTLINE)).toBe(true);
    expect(insidePolygon({ x: 20, y: 20 }, LID_OUTLINE)).toBe(true);
  });

  it("glues the lid down only at its feet, and never onto a capacitor", () => {
    for (const s of SEALANT) {
      expect(insidePolygon(s.at, LID_OUTLINE)).toBe(true);
      expect(insideRect(s.at, LID_CAVITY)).toBe(false);
    }
    for (const cap of CAPS) {
      for (const c of corners(cap)) {
        const underLid = insidePolygon(c, LID_OUTLINE);
        if (underLid) expect(insideRect(c, LID_CAVITY)).toBe(true);
      }
    }
    expect(LID_SKIRT).toBeGreaterThan(Z.cap);
  });

  it("stays assembled at 0 and lifts upper layers further when pulled apart", () => {
    for (const p of PARTS) expect(liftOf(p, 0)).toBeCloseTo(0);
    expect(liftOf("lid", 1)).toBeGreaterThan(liftOf("solder", 1));
    expect(liftOf("solder", 1)).toBeGreaterThan(liftOf("ccd", 1));
    expect(liftOf("ccd", 1)).toBeGreaterThan(liftOf("bumps", 1));
    expect(liftOf("pads", 1)).toBeLessThan(0);
  });
});
