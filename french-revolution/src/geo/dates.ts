import type { Bi, Lang } from "../i18n";

type Month = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12";
type Day = `0${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}` | `${1 | 2}${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}` | "30" | "31";

/** A day in the Gregorian calendar, written YYYY-MM-DD, such as "1789-07-14". */
export type IsoDate = `${number}-${Month}-${Day}`;

const DAY_MS = 86_400_000;

/** Days since 1 January 1970. Throws on a date that does not exist, such as "1793-02-30". */
export function dayNumber(iso: IsoDate): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const [y, mo, d] = m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [NaN, NaN, NaN];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (!m || back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) throw new Error(`not a date: ${iso}`);
  return Math.round(t / DAY_MS);
}

export function fromDayNumber(n: number): IsoDate {
  return new Date(n * DAY_MS).toISOString().slice(0, 10) as IsoDate;
}

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const parts = (iso: IsoDate) => {
  dayNumber(iso);
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return { y, m, d };
};

/** "14 July 1789" or "1789年7月14日". */
export function formatDate(iso: IsoDate, lang: Lang): string {
  const { y, m, d } = parts(iso);
  return lang === "ja" ? `${y}年${m}月${d}日` : `${d} ${MONTHS_EN[m - 1]} ${y}`;
}

/** A label for a timeline tick: "1789", "Jul 1789" or "1789年7月", "14 Jul" or "7月14日". */
export function formatShort(iso: IsoDate, unit: "year" | "month" | "day", lang: Lang): string {
  const { y, m, d } = parts(iso);
  const mon = MONTHS_EN[m - 1]!.slice(0, 3);
  if (unit === "year") return String(y);
  if (unit === "month") return lang === "ja" ? `${y}年${m}月` : `${mon} ${y}`;
  return lang === "ja" ? `${m}月${d}日` : `${d} ${mon}`;
}

// ---------------------------------------------------------------- the Republican calendar

/**
 * The day each Republican year began, 1 Vendémiaire, from Year I to Year XIV. The calendar
 * ran from 22 September 1792 to 31 December 1805. Years III, VII, and XI had a sixth
 * complementary day, so the year after each starts one day later.
 */
const YEAR_STARTS: readonly IsoDate[] = [
  "1792-09-22", "1793-09-22", "1794-09-22", "1795-09-23", "1796-09-22", "1797-09-22", "1798-09-22",
  "1799-09-23", "1800-09-23", "1801-09-23", "1802-09-23", "1803-09-24", "1804-09-23", "1805-09-23",
];
const LAST_DAY: IsoDate = "1805-12-31";

/** Months 1 to 12 have 30 days each. Month 13 is the five or six complementary days at the end of the year. */
export type RepublicanDate = { year: number; month: number; day: number };

/** The Republican date of a Gregorian day, or null outside the 13 years the calendar was used. */
export function toRepublican(iso: IsoDate): RepublicanDate | null {
  const n = dayNumber(iso);
  if (n < dayNumber(YEAR_STARTS[0]!) || n > dayNumber(LAST_DAY)) return null;
  const year = YEAR_STARTS.filter((s) => dayNumber(s) <= n).length;
  const offset = n - dayNumber(YEAR_STARTS[year - 1]!);
  return { year, month: Math.floor(offset / 30) + 1, day: (offset % 30) + 1 };
}

export const REPUBLICAN_MONTHS: readonly Bi[] = [
  { en: "Vendémiaire", ja: "ヴァンデミエール" },
  { en: "Brumaire", ja: "ブリュメール" },
  { en: "Frimaire", ja: "フリメール" },
  { en: "Nivôse", ja: "ニヴォーズ" },
  { en: "Pluviôse", ja: "プリュヴィオーズ" },
  { en: "Ventôse", ja: "ヴァントーズ" },
  { en: "Germinal", ja: "ジェルミナール" },
  { en: "Floréal", ja: "フロレアル" },
  { en: "Prairial", ja: "プレリアル" },
  { en: "Messidor", ja: "メシドール" },
  { en: "Thermidor", ja: "テルミドール" },
  { en: "Fructidor", ja: "フリュクティドール" },
  { en: "complementary day", ja: "補充日" },
];

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];

/** "9 Thermidor Year II" or "共和暦2年テルミドール9日". */
export function formatRepublican(r: RepublicanDate, lang: Lang): string {
  const month = REPUBLICAN_MONTHS[r.month - 1]![lang];
  if (lang === "ja") return `共和暦${r.year}年${month}${r.day}日`;
  return r.month === 13 ? `${month} ${r.day}, Year ${ROMAN[r.year - 1]}` : `${r.day} ${month} Year ${ROMAN[r.year - 1]}`;
}
