import { describe, expect, it } from "vitest";
import { hemicycle } from "./hemicycle";

describe("hemicycle", () => {
  const seats = hemicycle(749, 13, 0.38);

  it("places exactly the seats asked for", () => {
    expect(seats).toHaveLength(749);
    expect(hemicycle(10, 3)).toHaveLength(10);
  });

  it("keeps every seat in the upper half ring", () => {
    for (const s of seats) {
      expect(s.y).toBeLessThanOrEqual(1e-9);
      const r = Math.hypot(s.x, s.y);
      expect(r).toBeGreaterThanOrEqual(0.38 - 1e-9);
      expect(r).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("orders seats from the left end of the arc to the right", () => {
    const angle = (i: number) => Math.atan2(-seats[i]!.y, seats[i]!.x);
    for (let i = 1; i < seats.length; i++) expect(angle(i)).toBeLessThanOrEqual(angle(i - 1) + 1e-9);
    expect(seats[0]!.x).toBeLessThan(0);
    expect(seats.at(-1)!.x).toBeGreaterThan(0);
  });

  it("splits the hall in half at the middle seat", () => {
    const left = seats.slice(0, 374).filter((s) => s.x > 1e-9);
    expect(left.length).toBeLessThan(10);
  });
});
