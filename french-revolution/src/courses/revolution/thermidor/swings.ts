import type { IsoDate } from "../../../geo/dates";

/**
 * Where a threat to the government came from. French historians call the Directory's answer the
 * "politique de bascule", the see-saw policy: strike the left, then the right, then the left.
 * "inside" is a blow from within the government itself.
 */
export type Side = "left" | "right" | "inside";

/** How the government met the threat. */
export type Means = "troops" | "police" | "law";

export type SwingId = "prairial3" | "vendemiaire4" | "babeuf" | "fructidor5" | "floreal6" | "prairial7" | "brumaire8";

/** One crisis of the republic after Thermidor. `overturned` marks a crisis that ended by cancelling an election's result. */
export type Swing = { id: SwingId; date: IsoDate; side: Side; means: Means; overturned?: true };

export const SWINGS: readonly Swing[] = [
  { id: "prairial3", date: "1795-05-20", side: "left", means: "troops" },
  { id: "vendemiaire4", date: "1795-10-05", side: "right", means: "troops" },
  { id: "babeuf", date: "1796-05-10", side: "left", means: "police" },
  { id: "fructidor5", date: "1797-09-04", side: "right", means: "troops", overturned: true },
  { id: "floreal6", date: "1798-05-11", side: "left", means: "law", overturned: true },
  { id: "prairial7", date: "1799-06-18", side: "inside", means: "law" },
  { id: "brumaire8", date: "1799-11-09", side: "inside", means: "troops" },
];

/** The plank's angle in degrees: a threat from one side pushes that end down. */
export const TILT: Readonly<Record<Side, number>> = { left: -14, right: 14, inside: 0 };

/** The crises up to and including `index` that the government ended with soldiers. */
export const troopsSoFar = (index: number) => SWINGS.slice(0, index + 1).filter((s) => s.means === "troops").length;

/** The elections whose results the government cancelled, up to and including `index`. */
export const overturnedSoFar = (index: number) => SWINGS.slice(0, index + 1).filter((s) => s.overturned).length;
