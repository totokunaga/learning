import { describe, expect, it } from "vitest";
import { catchAll, catchFlaw, CHEAP_FIRST, FLAWS, move, type CheckId } from "./checks";

const permutations = (ids: readonly CheckId[]): CheckId[][] =>
  ids.length === 0 ? [[]] : ids.flatMap((id) => permutations(ids.filter((x) => x !== id)).map((rest) => [id, ...rest]));

const PERSON_FIRST: readonly CheckId[] = ["person", "judge", "holdout", "tests", "types", "lint"];

describe("order of checks", () => {
  it("finds an unused variable in 2 seconds for free when the linter goes first", () => {
    expect(catchFlaw(CHEAP_FIRST, "unused")).toEqual({ ran: ["lint"], seconds: 2, cents: 0 });
  });

  it("spends a person's 20 minutes on the same flaw when the person goes first", () => {
    expect(catchFlaw(PERSON_FIRST, "unused")).toEqual({ ran: ["person"], seconds: 1_200, cents: 2_000 });
  });

  it("needs a person for a wrong spec, whatever the order", () => {
    for (const order of [CHEAP_FIRST, PERSON_FIRST]) expect(catchFlaw(order, "wrong-spec").ran).toContain("person");
  });

  it("takes two hours for six flaws with the person first, and under half an hour with the cheap checks first", () => {
    expect(catchAll(PERSON_FIRST).seconds).toBe(FLAWS.length * 1_200);
    expect(catchAll(CHEAP_FIRST).seconds).toBeLessThan(30 * 60);
  });

  it("has no order faster or cheaper than cheap first", () => {
    const all = permutations(CHEAP_FIRST).map(catchAll);
    expect(all).toHaveLength(720);
    expect(Math.min(...all.map((s) => s.seconds))).toBe(catchAll(CHEAP_FIRST).seconds);
    expect(Math.min(...all.map((s) => s.cents))).toBe(catchAll(CHEAP_FIRST).cents);
  });

  it("moves a check by one place and keeps the rest in order", () => {
    expect(move(PERSON_FIRST, 0, 1)).toEqual(["judge", "person", "holdout", "tests", "types", "lint"]);
    expect(move(PERSON_FIRST, 5, -1)).toEqual(["person", "judge", "holdout", "tests", "lint", "types"]);
  });
});
