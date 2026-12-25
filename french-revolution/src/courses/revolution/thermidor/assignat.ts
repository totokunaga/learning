import { dayNumber, type IsoDate } from "../../../geo/dates";

/**
 * What 100 livres of assignats fetched in coin in one month, from the Treasury tables, which the
 * government built from the price of gold and silver in Paris. `notes` is the paper in
 * circulation that month, in millions of livres, where the same source gives it.
 *
 * Source: Seymour E. Harris, The Assignats (Harvard University Press, 1930), pp. 166-186, the
 * summary at the end of each of his six periods. Each month sits on its 15th so that a point
 * falls in the middle of its month.
 */
export type Quote = { month: IsoDate; value: number; notes?: number };

export const QUOTES: readonly Quote[] = [
  { month: "1791-12-15", value: 77, notes: 1490 },
  { month: "1792-05-15", value: 58, notes: 1660 },
  { month: "1792-12-15", value: 72, notes: 2250 },
  { month: "1793-08-15", value: 22, notes: 4050 },
  { month: "1793-12-15", value: 48 },
  { month: "1794-07-15", value: 34, notes: 7200 },
  { month: "1794-08-15", value: 31, notes: 7600 },
  { month: "1794-11-15", value: 24, notes: 8000 },
  { month: "1795-02-15", value: 17, notes: 8800 },
  { month: "1795-05-15", value: 7.5, notes: 11400 },
  { month: "1795-08-15", value: 3, notes: 16400 },
  { month: "1795-11-15", value: 0.8, notes: 19700 },
];

/** Political events the chart marks, so that the student can line the curve up with them. */
export type MarkerId = "maximum" | "thermidor" | "repeal" | "germinal" | "prairial" | "vendemiaire";

export const MARKERS: readonly { id: MarkerId; date: IsoDate }[] = [
  { id: "maximum", date: "1793-09-29" },
  { id: "thermidor", date: "1794-07-27" },
  { id: "repeal", date: "1794-12-24" },
  { id: "germinal", date: "1795-04-01" },
  { id: "prairial", date: "1795-05-20" },
  { id: "vendemiaire", date: "1795-10-05" },
];

/** The latest quote on or before `date`, or null before the first one. */
export function quoteAt(date: IsoDate): Quote | null {
  const n = dayNumber(date);
  return QUOTES.filter((q) => dayNumber(q.month) <= n).at(-1) ?? null;
}

/** The share of its coin value that the assignat lost from one quote to a later one, from 0 to 1. */
export const lostBetween = (from: Quote, to: Quote) => 1 - to.value / from.value;

/** How many livres in paper it took to buy one livre in coin. */
export const paperPerCoin = (q: Quote) => 100 / q.value;
