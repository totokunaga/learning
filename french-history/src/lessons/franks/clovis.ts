import type { LonLat } from "../../components/geo";
import type { Year } from "../era";

export const REIGN = { from: 481, to: 511 } as const;

export type SeatId = "tournai" | "soissons" | "paris";
export const SEATS: Record<SeatId, LonLat> = { tournai: [3.39, 50.6], soissons: [3.32, 49.38], paris: [2.35, 48.86] };

/** Where Clovis held court: Tournai at first, Soissons after taking it, Paris after 508 (Gregory of Tours 2.38). */
export const seatAt = (year: Year): SeatId => (year >= 508 ? "paris" : year >= 486 ? "soissons" : "tournai");

export type ClovisEventId = "king" | "soissons" | "clotilde" | "alamanni" | "baptism" | "vouille" | "consul" | "cologne" | "death";

/** An event of Clovis's reign. `from` and `to` differ when historians disagree on the year. */
export type ClovisEvent = {
  readonly id: ClovisEventId;
  readonly from: Year;
  readonly to: Year;
  readonly at: LonLat;
  readonly battle: boolean;
};

export const CLOVIS_EVENTS: readonly ClovisEvent[] = [
  { id: "king", from: 481, to: 481, at: SEATS.tournai, battle: false },
  { id: "soissons", from: 486, to: 486, at: SEATS.soissons, battle: true },
  { id: "clotilde", from: 493, to: 493, at: SEATS.soissons, battle: false },
  { id: "alamanni", from: 496, to: 496, at: [6.65, 50.69], battle: true },
  { id: "baptism", from: 496, to: 508, at: [4.03, 49.26], battle: false },
  { id: "vouille", from: 507, to: 507, at: [0.17, 46.64], battle: true },
  { id: "consul", from: 508, to: 508, at: [0.69, 47.39], battle: false },
  { id: "cologne", from: 509, to: 509, at: [6.96, 50.94], battle: false },
  { id: "death", from: 511, to: 511, at: SEATS.paris, battle: false },
];

/**
 * The event to show for a year: an event dated exactly that year, else a disputed event whose range covers it,
 * else the latest dated event before it.
 */
export function eventAt(year: Year): ClovisEvent {
  const exact = CLOVIS_EVENTS.filter((e) => e.from === e.to);
  const onTheYear = exact.find((e) => e.from === year);
  if (onTheYear) return onTheYear;
  const range = CLOVIS_EVENTS.find((e) => e.from < e.to && e.from <= year && year <= e.to);
  if (range) return range;
  let found = exact[0]!;
  for (const e of exact) if (e.from <= year) found = e;
  return found;
}
