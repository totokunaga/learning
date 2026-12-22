import type { LonLat } from "../../components/geo";
import type { Year } from "../era";

export type CapitalId = "paris" | "orleans" | "soissons" | "reims";
export const CAPITALS: Record<CapitalId, LonLat> = {
  paris: [2.35, 48.86],
  orleans: [1.9, 47.9],
  soissons: [3.32, 49.38],
  reims: [4.03, 49.26],
};

export type KingId =
  | "clovis" | "theuderic" | "chlodomer" | "childebert" | "chlothar" | "charibert" | "guntram" | "sigibert" | "chilperic"
  | "chlothar2";

export type Share = { readonly king: KingId; readonly capital: CapitalId };

export type SplitId = "clovis" | "split511" | "after524" | "reunited558" | "split561" | "reunited613";

/** The Frankish kingdom at moments when it split or came back together, after Gregory of Tours 3.1, 3.18, 4.20, 4.22. */
export type Split = { readonly id: SplitId; readonly year: Year; readonly shares: readonly Share[] };

export const SPLITS: readonly Split[] = [
  { id: "clovis", year: 511, shares: [{ king: "clovis", capital: "paris" }] },
  {
    id: "split511",
    year: 511,
    shares: [
      { king: "theuderic", capital: "reims" },
      { king: "chlodomer", capital: "orleans" },
      { king: "childebert", capital: "paris" },
      { king: "chlothar", capital: "soissons" },
    ],
  },
  {
    id: "after524",
    year: 524,
    shares: [
      { king: "theuderic", capital: "reims" },
      { king: "childebert", capital: "paris" },
      { king: "chlothar", capital: "soissons" },
    ],
  },
  { id: "reunited558", year: 558, shares: [{ king: "chlothar", capital: "soissons" }] },
  {
    id: "split561",
    year: 561,
    shares: [
      { king: "sigibert", capital: "reims" },
      { king: "guntram", capital: "orleans" },
      { king: "charibert", capital: "paris" },
      { king: "chilperic", capital: "soissons" },
    ],
  },
  { id: "reunited613", year: 613, shares: [{ king: "chlothar2", capital: "paris" }] },
];
