import type { LonLat } from "../../components/geo";

/** A calendar date. Months and days count from 1. */
export type Day = { readonly y: number; readonly m: number; readonly d: number };

const ordinal = ({ y, m, d }: Day) => (y * 12 + (m - 1)) * 31 + (d - 1);
export const isBefore = (a: Day, b: Day) => ordinal(a) < ordinal(b);

export type KingId = "henry-ii" | "francis-ii" | "charles-ix" | "henry-iii" | "henry-iv" | "louis-xiii";
export type Faith = "catholic" | "protestant";
export type House = "valois" | "bourbon";

export type Reign = { readonly king: KingId; readonly from: Day; readonly born: Day; readonly house: House };

/** Kings of France from Henry II to Louis XIII, each from the day he became king. */
export const REIGNS: readonly Reign[] = [
  { king: "henry-ii", from: { y: 1547, m: 3, d: 31 }, born: { y: 1519, m: 3, d: 31 }, house: "valois" },
  { king: "francis-ii", from: { y: 1559, m: 7, d: 10 }, born: { y: 1544, m: 1, d: 19 }, house: "valois" },
  { king: "charles-ix", from: { y: 1560, m: 12, d: 5 }, born: { y: 1550, m: 6, d: 27 }, house: "valois" },
  { king: "henry-iii", from: { y: 1574, m: 5, d: 30 }, born: { y: 1551, m: 9, d: 19 }, house: "valois" },
  { king: "henry-iv", from: { y: 1589, m: 8, d: 2 }, born: { y: 1553, m: 12, d: 13 }, house: "bourbon" },
  { king: "louis-xiii", from: { y: 1610, m: 5, d: 14 }, born: { y: 1601, m: 9, d: 27 }, house: "bourbon" },
];

/** The king reigning on a day. A king counts from the day he succeeded. */
export function kingOn(day: Day): Reign {
  let reign: Reign | undefined;
  for (const r of REIGNS) if (!isBefore(day, r.from)) reign = r;
  if (!reign) throw new Error("no king of France in this table before 1547");
  return reign;
}

/** Whole years of age on a day. */
export function ageOn(born: Day, day: Day): number {
  const years = day.y - born.y;
  return isBefore(day, { y: day.y, m: born.m, d: born.d }) ? years - 1 : years;
}

/** Henry IV gave up the Protestant faith at Saint-Denis on this day. Every other king in the table was Catholic. */
export const ABJURATION: Day = { y: 1593, m: 7, d: 25 };

export const faithOf = (king: KingId, day: Day): Faith =>
  king === "henry-iv" && isBefore(day, ABJURATION) ? "protestant" : "catholic";

export type WarPlaceId = "paris" | "wassy" | "saint-cloud" | "saint-denis" | "nantes";

export const WAR_PLACES: Record<WarPlaceId, LonLat> = {
  paris: [2.35, 48.86],
  wassy: [4.95, 48.5],
  "saint-cloud": [2.0, 48.75],
  "saint-denis": [2.5, 49.05],
  nantes: [-1.55, 47.22],
};

export type StepId = "henry-ii-dies" | "wassy" | "bartholomew" | "henry-iii-killed" | "conversion" | "nantes" | "ravaillac";

/** `exact: false` means sources agree on the month but give different days, so the view shows only the month. */
export type WarStep = { readonly id: StepId; readonly day: Day; readonly exact: boolean; readonly place: WarPlaceId };

/** The chain of causes and effects, in date order. Each step is a cause of the next. */
export const STEPS: readonly WarStep[] = [
  { id: "henry-ii-dies", day: { y: 1559, m: 7, d: 10 }, exact: true, place: "paris" },
  { id: "wassy", day: { y: 1562, m: 3, d: 1 }, exact: true, place: "wassy" },
  { id: "bartholomew", day: { y: 1572, m: 8, d: 24 }, exact: true, place: "paris" },
  { id: "henry-iii-killed", day: { y: 1589, m: 8, d: 2 }, exact: true, place: "saint-cloud" },
  { id: "conversion", day: ABJURATION, exact: true, place: "saint-denis" },
  { id: "nantes", day: { y: 1598, m: 4, d: 13 }, exact: false, place: "nantes" },
  { id: "ravaillac", day: { y: 1610, m: 5, d: 14 }, exact: true, place: "paris" },
];

/** Who wears the crown once a step has happened. */
export function crownAfter(step: WarStep) {
  const reign = kingOn(step.day);
  return { king: reign.king, house: reign.house, faith: faithOf(reign.king, step.day), age: ageOn(reign.born, step.day) };
}

export type TownId =
  | "la-rochelle"
  | "montauban"
  | "nimes"
  | "montpellier"
  | "saumur"
  | "sancerre"
  | "castres"
  | "paris"
  | "rouen"
  | "toulouse"
  | "lyon"
  | "reims";

export type Town = { readonly id: TownId; readonly at: LonLat; readonly side: Faith };

/**
 * Towns that each side held or controlled for long stretches of the wars. Simplified: many towns changed hands,
 * and a town could have a large minority of the other faith.
 */
export const TOWNS: readonly Town[] = [
  { id: "la-rochelle", at: [-1.15, 46.16], side: "protestant" },
  { id: "montauban", at: [1.35, 44.02], side: "protestant" },
  { id: "nimes", at: [4.36, 43.84], side: "protestant" },
  { id: "montpellier", at: [3.88, 43.61], side: "protestant" },
  { id: "saumur", at: [-0.08, 47.26], side: "protestant" },
  { id: "sancerre", at: [2.84, 47.33], side: "protestant" },
  { id: "castres", at: [2.24, 43.6], side: "protestant" },
  { id: "paris", at: [2.35, 48.86], side: "catholic" },
  { id: "rouen", at: [1.1, 49.44], side: "catholic" },
  { id: "toulouse", at: [1.44, 43.6], side: "catholic" },
  { id: "lyon", at: [4.83, 45.76], side: "catholic" },
  { id: "reims", at: [4.03, 49.26], side: "catholic" },
];
