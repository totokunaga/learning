import type { Bi } from "../i18n";

/** A calendar year. Negative numbers are years BC, so -52 is 52 BC. There is no year 0. */
export type Year = number;

export type Era = { readonly from: Year; readonly to: Year };

/** The whole course, from the founding of Massalia to Bonaparte's coup. */
export const COURSE: Era = { from: -600, to: 1800 };

/** Where a year sits on the course timeline, from 0 at the start to 1 at the end. */
export const position = (y: Year, span: Era = COURSE) => (y - span.from) / (span.to - span.from);

export const formatYear = (y: Year): Bi =>
  y < 0 ? { en: `${-y} BC`, ja: `紀元前${-y}年` } : { en: `${y}`, ja: `${y}年` };

export const formatEra = (e: Era): Bi => {
  const a = formatYear(e.from);
  const b = formatYear(e.to);
  return { en: `${a.en} to ${b.en}`, ja: `${a.ja}〜${b.ja}` };
};
