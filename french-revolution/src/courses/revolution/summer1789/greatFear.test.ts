import { describe, expect, it } from "vitest";
import { FRANCE } from "../../../geo/views";
import { km, pace, SPARED, START, STARTS } from "./greatFear";

describe("the Great Fear", () => {
  it("starts in six places, all inside the map", () => {
    expect(STARTS).toHaveLength(6);
    for (const id of STARTS)
      for (const s of [START[id].origin, ...START[id].toward]) {
        expect(s.at[0]).toBeGreaterThan(FRANCE.west);
        expect(s.at[0]).toBeLessThan(FRANCE.east);
        expect(s.at[1]).toBeGreaterThan(FRANCE.south);
        expect(s.at[1]).toBeLessThan(FRANCE.north);
      }
  });

  it("measures distances on the earth: Crépy to Soissons is about 35 km", () => {
    const [crepy, soissons] = START.soissonnais.toward;
    expect(km(crepy!.at, soissons!.at)).toBeGreaterThan(32);
    expect(km(crepy!.at, soissons!.at)).toBeLessThan(38);
  });

  it("moved from Crépy to Soissons faster than a person walks, but slower than a galloping rider", () => {
    const [crepy, soissons] = START.soissonnais.toward;
    const v = pace(crepy!, soissons!);
    expect(v).toBeGreaterThan(5);
    expect(v).toBeLessThan(15);
  });

  it("leaves Alsace, Lorraine, and Brittany out", () => {
    expect([...SPARED].sort()).toEqual(["alsace", "brittany", "lorraine"]);
  });
});
