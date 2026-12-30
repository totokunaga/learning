/** A made-up team. It writes changes at one speed and reviews them at another, and the difference piles up. */

export const DAYS = 20;
export const MAX_PER_DAY = 12;

export type Setup = {
  /** Changes written per day. */
  written: number;
  /** Changes that people can review per day. */
  reviewed: number;
  /** True when checks merge every second change, so people review only the rest. */
  checksSettleHalf: boolean;
};

/** Totals since day 0, at the end of `day`. */
export type Day = { day: number; written: number; merged: number; waiting: number };

/** Changes per day that need a person. */
export const forPeople = (s: Setup): number => (s.checksSettleHalf ? s.written / 2 : s.written);

export function simulate(s: Setup): readonly Day[] {
  const days: Day[] = [{ day: 0, written: 0, merged: 0, waiting: 0 }];
  for (let day = 1; day <= DAYS; day++) {
    const last = days[day - 1]!;
    const written = last.written + s.written;
    const waiting = Math.max(0, last.waiting + forPeople(s) - s.reviewed);
    days.push({ day, written, merged: written - waiting, waiting });
  }
  return days;
}

/** Working days until people get to a change that joins the queue at the end of `day`. */
export const waitDays = (s: Setup, day: Day): number => day.waiting / s.reviewed;
