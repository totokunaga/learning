import { describe, expect, it } from "vitest";
import { ACTIVE, DEPUTIES, ELECTORS, PASSIVE, PEOPLE, PER_DOT, STEPS, percent, remaining, sieve } from "./citizens";

const count = (step: (typeof STEPS)[number], kind: string) => sieve(step).filter((k) => k === kind).length;

describe("who could vote in 1791", () => {
  it("draws all 28 million people as 280 dots", () => {
    expect(sieve("everyone")).toHaveLength(PEOPLE / PER_DOT);
    expect(count("everyone", "active")).toBe(280);
  });

  it("keeps only men aged 25 and over, then splits them into active and passive", () => {
    expect(count("men", "active")).toBe(73);
    expect(count("active", "active")).toBe(43);
    expect(count("active", "passive")).toBe(30);
    expect(count("active", "excluded")).toBe(280 - 73);
  });

  it("matches the shares the sources give", () => {
    expect(percent(ACTIVE, PEOPLE)).toBe(15);
    expect(percent(ACTIVE, ACTIVE + PASSIVE)).toBeGreaterThanOrEqual(58);
    expect(percent(ACTIVE, ACTIVE + PASSIVE)).toBeLessThanOrEqual(61);
  });

  it("narrows at every step, down to about 43,000 electors choosing 745 deputies", () => {
    for (let i = 1; i < STEPS.length; i++) expect(remaining(STEPS[i]!)).toBeLessThan(remaining(STEPS[i - 1]!));
    expect(ELECTORS).toBe(42_984);
    expect(DEPUTIES).toBeLessThan(ELECTORS);
  });

  it("never moves a dot from one group to another except by a rule removing it", () => {
    const men = sieve("men"), active = sieve("active");
    men.forEach((k, i) => k === "excluded" && expect(active[i]).toBe("excluded"));
  });
});
