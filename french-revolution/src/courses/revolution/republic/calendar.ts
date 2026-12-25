import type { Bi } from "../../../i18n";
import { dayNumber, fromDayNumber, toRepublican, type IsoDate, type RepublicanDate } from "../../../geo/dates";

/** What each month's name refers to, in order from Vendémiaire, the grape harvest of early autumn. */
export const MONTH_MEANINGS: readonly Bi[] = [
  { en: "the grape harvest", ja: "ぶどうの収穫" },
  { en: "mist", ja: "霧" },
  { en: "frost", ja: "霜" },
  { en: "snow", ja: "雪" },
  { en: "rain", ja: "雨" },
  { en: "wind", ja: "風" },
  { en: "seeds sprouting", ja: "芽生え" },
  { en: "flowers", ja: "花" },
  { en: "meadows", ja: "牧草地" },
  { en: "the grain harvest", ja: "麦の刈り入れ" },
  { en: "heat", ja: "暑さ" },
  { en: "fruit", ja: "果実" },
];

/** The ten days of a décade, the Republican week. Décadi, the tenth, was the day of rest. */
export const DECADE_DAYS: readonly Bi[] = [
  { en: "Primidi", ja: "プリミディ" },
  { en: "Duodi", ja: "デュオディ" },
  { en: "Tridi", ja: "トリディ" },
  { en: "Quartidi", ja: "カルティディ" },
  { en: "Quintidi", ja: "カンティディ" },
  { en: "Sextidi", ja: "セクスティディ" },
  { en: "Septidi", ja: "セプティディ" },
  { en: "Octidi", ja: "オクティディ" },
  { en: "Nonidi", ja: "ノニディ" },
  { en: "Décadi", ja: "デカディ" },
];

export type Season = "autumn" | "winter" | "spring" | "summer";

/** A day on the Republican calendar's year, as a dial shows it. */
export type Dial = {
  rep: RepublicanDate;
  /** 0 on 1 Vendémiaire. */
  dayOfYear: number;
  /** 365, or 366 in a year with a sixth complementary day. */
  yearLength: number;
  /** 1 to 10 within the décade, or null on a complementary day, which belonged to no décade. */
  decadeDay: number | null;
  season: Season;
  /** 0 to 6 from Sunday: the day of the week in the old calendar. */
  weekday: number;
};

const SEASONS: readonly Season[] = ["autumn", "winter", "spring", "summer"];

/** The dial for a Gregorian day, or null outside 22 September 1792 to 31 December 1805. */
export function dial(iso: IsoDate): Dial | null {
  const rep = toRepublican(iso);
  if (!rep) return null;
  const dayOfYear = (rep.month - 1) * 30 + rep.day - 1;
  const n = dayNumber(iso);
  const day366 = toRepublican(fromDayNumber(n - dayOfYear + 365));
  return {
    rep,
    dayOfYear,
    yearLength: day366?.year === rep.year ? 366 : 365,
    decadeDay: rep.month === 13 ? null : ((rep.day - 1) % 10) + 1,
    season: SEASONS[Math.min(3, Math.floor((rep.month - 1) / 3))]!,
    weekday: (((n + 4) % 7) + 7) % 7,
  };
}

/** Dates to try first. */
export const FAMOUS: readonly { date: IsoDate; title: Bi }[] = [
  { date: "1792-09-22", title: { en: "The first day of Year I", ja: "共和暦1年の最初の日" } },
  { date: "1793-01-21", title: { en: "Louis XVI is executed", ja: "ルイ16世の処刑" } },
  { date: "1793-10-16", title: { en: "Marie Antoinette is executed", ja: "マリー・アントワネットの処刑" } },
  { date: "1794-07-27", title: { en: "Robespierre falls", ja: "ロベスピエールの失脚" } },
  { date: "1799-11-09", title: { en: "Bonaparte takes power", ja: "ボナパルトが権力をにぎる" } },
  { date: "1805-12-31", title: { en: "The calendar's last day", ja: "共和暦の最後の日" } },
];
