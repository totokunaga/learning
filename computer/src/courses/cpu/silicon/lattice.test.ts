import { describe, expect, it } from "vitest";
import { BOND_CENTERS, BOND_LENGTH, DOPANT_SITES, LATTICE, START_HOLES, hop, type Hole } from "./lattice";

/** Silicon's cubic cell is 0.543 nm on a side, and neighboring atoms are 0.235 nm apart. */
const CELL_NM = 0.543;
const x = (h: Hole) => BOND_CENTERS[h.bond]![0];
const atomsOf = (bond: number) => [LATTICE.bonds[bond]!.a, LATTICE.bonds[bond]!.b];
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe("the silicon crystal", () => {
  it("bonds every atom to exactly 4 neighbors", () => {
    const counts = LATTICE.atoms.map((_, i) => LATTICE.bonds.filter((b) => b.a === i || b.b === i).length);
    expect(new Set(counts)).toEqual(new Set([4]));
  });

  it("puts neighbors 0.235 nm apart", () => {
    for (const b of LATTICE.bonds) {
      const d = Math.hypot(b.to[0] - b.from[0], b.to[1] - b.from[1], b.to[2] - b.from[2]);
      expect(d * CELL_NM).toBeCloseTo(0.235, 3);
      expect(d).toBeCloseTo(BOND_LENGTH, 9);
    }
  });

  it("starts each hole on a bond of its boron atom", () => {
    START_HOLES.forEach((h, i) => expect(atomsOf(h.bond)).toContain(DOPANT_SITES[i]));
  });
});

describe("holes", () => {
  it("wander to a neighboring bond at random with no battery", () => {
    let holes = START_HOLES;
    const random = seeded(7);
    for (let i = 0; i < 200; i++) {
      const next = hop(holes, false, random);
      next.forEach((h, k) => {
        const before = holes[k]!;
        if (h.bond !== before.bond) expect(atomsOf(h.bond).some((a) => atomsOf(before.bond).includes(a))).toBe(true);
      });
      holes = next;
    }
  });

  it("move toward the battery's − side, and come back in at the + side", () => {
    let holes = START_HOLES;
    const random = seeded(3);
    let wraps = 0;
    for (let i = 0; i < 60; i++) {
      const next = hop(holes, true, random);
      next.forEach((h, k) => {
        if (h.from === null) {
          wraps++;
          expect(x(h)).toBeGreaterThan(LATTICE.size[0] - 0.5);
        } else expect(x(h)).toBeLessThan(x(holes[k]!));
      });
      holes = next;
    }
    expect(wraps).toBeGreaterThanOrEqual(3);
  });

  it("never share a bond", () => {
    let holes = START_HOLES;
    const random = seeded(11);
    for (let i = 0; i < 300; i++) {
      holes = hop(holes, i % 50 > 25, random);
      expect(new Set(holes.map((h) => h.bond)).size).toBe(holes.length);
    }
  });
});
