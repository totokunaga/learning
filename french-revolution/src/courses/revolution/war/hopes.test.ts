import { describe, expect, it } from "vitest";
import { STANCES, score } from "./hopes";

describe("who wanted war in 1792", () => {
  it("has Robespierre as the one voice against it", () => {
    expect(STANCES.filter((s) => s.wanted === "peace").map((s) => s.who)).toEqual(["robespierre"]);
  });

  it("says who each person was before the student guesses, and that Robespierre had no vote in the Assembly", () => {
    for (const s of STANCES) expect(s.role.en && s.role.ja, s.who).toBeTruthy();
    const robespierre = STANCES.find((s) => s.who === "robespierre");
    expect(robespierre?.role.en).toContain("not a member of the new Assembly");
  });

  it("scores only the guesses made so far", () => {
    expect(score({})).toEqual({ right: 0, guessed: 0 });
    expect(score({ brissot: "war", robespierre: "war" })).toEqual({ right: 1, guessed: 2 });
  });

  it("gives full marks to the right answers", () => {
    const all = Object.fromEntries(STANCES.map((s) => [s.who, s.wanted]));
    expect(score(all)).toEqual({ right: STANCES.length, guessed: STANCES.length });
  });
});
