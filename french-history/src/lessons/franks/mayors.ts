import type { Year } from "../era";

/** How much power the mayor of the palace holds, from the bottom rung to the top. */
export type Rung = "household" | "childKing" | "allFranks" | "army" | "emptyThrone" | "crown";
export const RUNGS: readonly Rung[] = ["household", "childKing", "allFranks", "army", "emptyThrone", "crown"];

/** Where the Merovingian king is: on the throne, absent, or shut away in a monastery. */
export type KingPlace = "throne" | "none" | "monastery";

export type MayorStepId = "y613" | "y639" | "y687" | "y732" | "y737" | "y743" | "y751";

export type MayorStep = { readonly id: MayorStepId; readonly year: Year; readonly mayor: Rung; readonly king: KingPlace };

export const MAYOR_STEPS: readonly MayorStep[] = [
  { id: "y613", year: 613, mayor: "household", king: "throne" },
  { id: "y639", year: 639, mayor: "childKing", king: "throne" },
  { id: "y687", year: 687, mayor: "allFranks", king: "throne" },
  { id: "y732", year: 732, mayor: "army", king: "throne" },
  { id: "y737", year: 737, mayor: "emptyThrone", king: "none" },
  { id: "y743", year: 743, mayor: "army", king: "throne" },
  { id: "y751", year: 751, mayor: "crown", king: "monastery" },
];

export const rungIndex = (r: Rung) => RUNGS.indexOf(r);
