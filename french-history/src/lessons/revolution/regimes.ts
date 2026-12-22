/** A month as one number, so months compare and subtract simply. */
export type Month = number;
export const ym = (year: number, month: number): Month => year * 12 + (month - 1);
export const yearOf = (m: Month) => Math.floor(m / 12);
export const monthOf = (m: Month) => (m % 12) + 1;

export type RegimeId = "estates" | "national-assembly" | "constitutional" | "convention" | "terror" | "thermidor" | "directory" | "consulate";

/** Who ran the government. `size` is how many people shared the top of it. */
export type Executive = { readonly kind: "king" | "ministers" | "committee" | "directors" | "consuls"; readonly size: number };

export type Regime = {
  readonly id: RegimeId;
  readonly from: Month;
  readonly executive: Executive;
  /** Whether France still had a king on the throne. */
  readonly king: boolean;
};

/** Regimes from the opening of the Estates-General to the coup of Brumaire, in order. Each lasts until the next begins. */
export const REGIMES: readonly Regime[] = [
  { id: "estates", from: ym(1789, 5), executive: { kind: "king", size: 1 }, king: true },
  { id: "national-assembly", from: ym(1789, 6), executive: { kind: "king", size: 1 }, king: true },
  { id: "constitutional", from: ym(1791, 10), executive: { kind: "king", size: 1 }, king: true },
  { id: "convention", from: ym(1792, 8), executive: { kind: "ministers", size: 6 }, king: false },
  { id: "terror", from: ym(1793, 9), executive: { kind: "committee", size: 12 }, king: false },
  { id: "thermidor", from: ym(1794, 8), executive: { kind: "committee", size: 12 }, king: false },
  { id: "directory", from: ym(1795, 10), executive: { kind: "directors", size: 5 }, king: false },
  { id: "consulate", from: ym(1799, 11), executive: { kind: "consuls", size: 3 }, king: false },
];

export const START: Month = ym(1789, 5);
export const END: Month = ym(1799, 12);

export function regimeAt(m: Month): Regime {
  let current = REGIMES[0]!;
  for (const r of REGIMES) if (r.from <= m) current = r;
  return current;
}

export type EventId =
  | "estates-open"
  | "bastille"
  | "declaration"
  | "october-days"
  | "varennes"
  | "war"
  | "tuileries"
  | "republic"
  | "king-executed"
  | "suspects"
  | "gouges"
  | "robespierre"
  | "directory"
  | "brumaire";

export type RevEvent = { readonly id: EventId; readonly at: Month; readonly day: number };

export const EVENTS: readonly RevEvent[] = [
  { id: "estates-open", at: ym(1789, 5), day: 5 },
  { id: "bastille", at: ym(1789, 7), day: 14 },
  { id: "declaration", at: ym(1789, 8), day: 26 },
  { id: "october-days", at: ym(1789, 10), day: 5 },
  { id: "varennes", at: ym(1791, 6), day: 20 },
  { id: "war", at: ym(1792, 4), day: 20 },
  { id: "tuileries", at: ym(1792, 8), day: 10 },
  { id: "republic", at: ym(1792, 9), day: 22 },
  { id: "king-executed", at: ym(1793, 1), day: 21 },
  { id: "suspects", at: ym(1793, 9), day: 17 },
  { id: "gouges", at: ym(1793, 11), day: 3 },
  { id: "robespierre", at: ym(1794, 7), day: 28 },
  { id: "directory", at: ym(1795, 10), day: 31 },
  { id: "brumaire", at: ym(1799, 11), day: 9 },
];

/** The most recent event at or before month `m`. */
export function lastEventAt(m: Month): RevEvent {
  let current = EVENTS[0]!;
  for (const e of EVENTS) if (e.at <= m) current = e;
  return current;
}
