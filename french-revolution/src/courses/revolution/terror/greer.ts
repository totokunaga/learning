import type { Bi } from "../../../i18n";
import { dayNumber, type IsoDate } from "../../../geo/dates";
import type { LonLat } from "../../../geo/project";

/**
 * Donald Greer, The Incidence of the Terror during the French Revolution (1935). He counted the
 * death sentences that courts passed and carried out from March 1793 to August 1794, from the
 * records that survive. He left out people killed without any trial and people who died in prison.
 */
export const GREER_TOTAL = 16594;

/** One of the ten regions Greer grouped the departments into. `at` is a rough middle for the map. */
export type GreerRegion = { id: string; name: Bi; departments: number; deaths: number; at: LonLat };

export const GREER_REGIONS: readonly GreerRegion[] = [
  { id: "west", name: { en: "West", ja: "西部" }, departments: 13, deaths: 8674, at: [-1.2, 47.35] },
  { id: "southeast", name: { en: "Southeast", ja: "南東部" }, departments: 13, deaths: 3158, at: [5.3, 45.05] },
  { id: "paris", name: { en: "Paris", ja: "パリ" }, departments: 1, deaths: 2639, at: [2.35, 48.86] },
  { id: "north", name: { en: "North", ja: "北部" }, departments: 3, deaths: 551, at: [2.75, 50.3] },
  { id: "southwest", name: { en: "Southwest", ja: "南西部" }, departments: 10, deaths: 476, at: [0.3, 44.15] },
  { id: "south", name: { en: "South", ja: "南部" }, departments: 9, deaths: 434, at: [3.2, 43.75] },
  { id: "northwest", name: { en: "Northwest", ja: "北西部" }, departments: 5, deaths: 268, at: [-0.45, 49.05] },
  { id: "east", name: { en: "East", ja: "東部" }, departments: 13, deaths: 243, at: [6.0, 48.35] },
  { id: "centre", name: { en: "Centre", ja: "中部" }, departments: 13, deaths: 124, at: [2.55, 46.5] },
  { id: "around-paris", name: { en: "Around Paris", ja: "パリ周辺" }, departments: 6, deaths: 27, at: [1.6, 48.3] },
];

/** A region's part of the total, as a whole percent. */
export const percentOf = (deaths: number) => Math.round((deaths / GREER_TOTAL) * 100);

/** A circle's radius for `deaths`, so that areas, not radii, compare the counts. */
export const radiusFor = (deaths: number, largest: number, maxRadius: number) => maxRadius * Math.sqrt(deaths / largest);

/** A span of the Revolutionary Tribunal's work in Paris and the death sentences in it. */
export type TribunalSpan = { id: "before" | "after"; from: IsoDate; to: IsoDate; deaths: number };

/**
 * Death sentences of the Revolutionary Tribunal in Paris, before and after the law of 22 Prairial
 * (10 June 1794), as Antoine Boulant counts them in Le Tribunal révolutionnaire (2018).
 */
export const PARIS_TRIBUNAL: readonly TribunalSpan[] = [
  { id: "before", from: "1793-04-06", to: "1794-06-09", deaths: 1251 },
  { id: "after", from: "1794-06-10", to: "1794-07-27", deaths: 1376 },
];

/** Days in a span, counting both ends. */
export const daysIn = (s: TribunalSpan) => dayNumber(s.to) - dayNumber(s.from) + 1;

/** Death sentences per week over the span. */
export const perWeek = (s: TribunalSpan) => (s.deaths * 7) / daysIn(s);

/**
 * Greer's total by the order of society each person came from, in percent. Nobles, clergy, and the
 * Third Estate make 8.5, 6.5, and 85. Peasants and urban workers are Greer's own groups inside the
 * Third Estate, and "others" is the rest of it, mostly the middle classes.
 */
export type Group = { id: "nobles" | "clergy" | "peasants" | "workers" | "others"; percent: number };

export const GREER_GROUPS: readonly Group[] = [
  { id: "peasants", percent: 28 },
  { id: "workers", percent: 31 },
  { id: "others", percent: 26 },
  { id: "clergy", percent: 6.5 },
  { id: "nobles", percent: 8.5 },
];

/** One square per `100 / n` percent, in group order, for a unit chart of `n` squares. */
export function squares(groups: readonly Group[], n: number): Group["id"][] {
  return groups.flatMap((g) => Array<Group["id"]>(Math.round((g.percent * n) / 100)).fill(g.id));
}
