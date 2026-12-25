import { describe, expect, it } from "vitest";
import { unknownNames, vocabulary } from "./census";
import { formsPattern } from "./mentions";

const vocab = vocabulary(["when the king met them in the hall, the assembly argued about laws, duke and count, then year one."]);
const unknown = (text: string, known: string[] = []) => unknownNames(text, formsPattern(known, "en"), vocab).map((n) => n.text);

describe("vocabulary", () => {
  it("holds the words a text writes in lowercase, without possessives", () => {
    expect([...vocabulary(["The king's hall", "Paris"])].sort()).toEqual(["hall", "king"]);
  });
});

describe("unknownNames", () => {
  it("finds a name at the start of a sentence and inside one", () => {
    expect(unknown("Montesquieu argued about laws. Then the king met Diderot.")).toEqual(["Montesquieu", "Diderot"]);
  });

  it("reads first names, particles and titles as one name, and drops ordinary words at its ends", () => {
    expect(unknown("When Claude Joseph Rouget de Lisle met the Duke of Enghien and the Count of Clermont-Tonnerre")).toEqual([
      "Claude Joseph Rouget de Lisle",
      "Enghien",
      "Clermont-Tonnerre",
    ]);
  });

  it("reads an elided particle and a possessive as part of the name", () => {
    expect(unknown("Diderot and d'Alembert's book")).toEqual(["Diderot", "d'Alembert's"]);
  });

  it("passes known forms with their possessives, ordinary words, months, days and acronyms", () => {
    expect(unknown("In July the Assembly met Robespierre's allies on Sundays. DNA tests in Year II.", ["Robespierre"])).toEqual([]);
  });

  it("counts a known form only when it holds the whole word, and a numeral after a name only when it is known", () => {
    expect(unknown("Louis met Louis-Philippe and Louis XV, then Louis XVI.", ["Louis", "Louis XVI"])).toEqual(["Louis-Philippe", "Louis XV"]);
  });
});
