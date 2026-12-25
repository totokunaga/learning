import { describe, expect, it } from "vitest";
import { DUTIES, PERSONS, split } from "./harvest";

describe("a harvest of 120 sheaves", () => {
  it("loses one sheaf in seven to the tithe in Lorraine but one in fifty in maritime Flanders", () => {
    expect(split("lorraine", false).tithe).toBe(17);
    expect(split("flanders", false).tithe).toBe(2);
  });

  it("loses another 15 sheaves where the land owes the lord a champart", () => {
    const s = split("berry", true);
    expect([s.tithe, s.champart, s.left]).toEqual([9, 15, 96]);
  });

  it("never loses or invents a sheaf", () => {
    for (const owes of [true, false]) {
      const s = split("southwest", owes);
      expect(s.tithe + s.champart + s.left).toBe(120);
    }
  });
});

describe("the king's taxes", () => {
  it("fall on the commoner in full, while nobles and clergy are exempt from the taille", () => {
    expect(DUTIES.peasant).toEqual({ taille: "pays", gabelle: "pays", newer: "pays" });
    expect(DUTIES.noble.taille).toBe("exempt");
    expect(DUTIES.priest.taille).toBe("exempt");
  });

  it("let nobody but the commoner pay every tax in full", () => {
    const full = PERSONS.filter((p) => Object.values(DUTIES[p]).every((d) => d === "pays"));
    expect(full).toEqual(["peasant"]);
  });
});
