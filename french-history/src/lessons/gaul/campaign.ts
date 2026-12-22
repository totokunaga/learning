import type { LonLat } from "../../components/geo";
import type { Year } from "../era";

/** Who won at a stop. A crossing is a march with no battle. */
export type Outcome = "rome" | "gauls" | "crossing";

export type StopId =
  | "geneva" | "helvetii" | "ariovistus" | "sabis" | "veneti" | "rhine" | "britain" | "atuatuca" | "cenabum"
  | "avaricum" | "gergovia" | "alesia";

export type Stop = { readonly id: StopId; readonly year: Year; readonly at: LonLat; readonly outcome: Outcome };

/** Caesar's Gallic War, 58 to 52 BC, in the order of his own account. Places whose site is debated use the usual identification. */
export const CAMPAIGN: readonly Stop[] = [
  { id: "geneva", year: -58, at: [6.14, 46.2], outcome: "crossing" },
  { id: "helvetii", year: -58, at: [4.04, 46.92], outcome: "rome" },
  { id: "ariovistus", year: -58, at: [7.3, 47.85], outcome: "rome" },
  { id: "sabis", year: -57, at: [3.95, 50.28], outcome: "rome" },
  { id: "veneti", year: -56, at: [-2.95, 47.5], outcome: "rome" },
  { id: "rhine", year: -55, at: [7.45, 50.43], outcome: "crossing" },
  { id: "britain", year: -55, at: [1.6, 50.73], outcome: "crossing" },
  { id: "atuatuca", year: -54, at: [5.6, 50.7], outcome: "gauls" },
  { id: "cenabum", year: -52, at: [1.9, 47.9], outcome: "rome" },
  { id: "avaricum", year: -52, at: [2.4, 47.08], outcome: "rome" },
  { id: "gergovia", year: -52, at: [3.12, 45.71], outcome: "gauls" },
  { id: "alesia", year: -52, at: [4.5, 47.54], outcome: "rome" },
];

/** The stops reached by step `i`, so the view can draw the trail behind Caesar. */
export const trailTo = (i: number): readonly Stop[] => CAMPAIGN.slice(0, Math.max(0, i) + 1);
