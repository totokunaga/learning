import { describe, expect, it } from "vitest";
import { toRepublican } from "../../../geo/dates";
import { MOST_YES, PLEBISCITES, inflation, noShare } from "./votes";

const vote = (id: string) => PLEBISCITES.find((p) => p.id === id)!;

describe("the plebiscites of the Consulate", () => {
  it("proclaims each result on its Republican date", () => {
    expect(toRepublican(vote("year8").proclaimed)).toEqual({ year: 8, month: 5, day: 18 });
    expect(toRepublican(vote("year10").proclaimed)).toEqual({ year: 10, month: 11, day: 14 });
    expect(toRepublican(vote("year12").proclaimed)).toEqual({ year: 13, month: 2, day: 15 });
  });

  it("adds up to the voters the senatus-consultes counted in 1802 and 1804", () => {
    expect(vote("year10").yes + vote("year10").no).toBe(3_577_259);
    expect(vote("year12").yes + vote("year12").no).toBe(3_524_254);
  });

  it("roughly doubled the yes vote of 1800, by Langlois's estimate", () => {
    const x = inflation(vote("year8"))!;
    expect(x).toBeGreaterThan(1.8);
    expect(x).toBeLessThan(2.1);
    expect(inflation(vote("year10"))).toBeNull();
  });

  it("counted fewer than 3 no votes in every thousand", () => {
    for (const p of PLEBISCITES) expect(noShare(p)).toBeLessThan(0.003);
    expect(MOST_YES).toBe(vote("year10").yes);
  });
});
