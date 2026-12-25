import { dayNumber, type IsoDate } from "../../../geo/dates";
import { segments, type Segment, type Status, type Step } from "./status";

/** The laws and events that changed someone's rights, each on the day it was decreed or took effect. */
export const LAWS = {
  /** Edict of Versailles: Protestants may marry and register births before a royal official. */
  edict1787: "1787-11-07",
  /** Non-Catholics may hold every civil and military post. */
  protestants1789: "1789-12-24",
  /** The Jews of Bordeaux and Bayonne, called "Portuguese", become active citizens. */
  sephardim1790: "1790-01-28",
  /** Men of color born of two free parents may vote in the colonies. */
  freeColor1791: "1791-05-15",
  /** The Assembly hands colonial status back to the colonial assemblies, undoing 15 May. */
  revoked1791: "1791-09-24",
  /** All Jews in France become citizens (Duport's motion). */
  jews1791: "1791-09-27",
  /** Free men of color and free Black men vote and sit on equal terms with whites. */
  law1792: "1792-04-04",
  /** Divorce on the same grounds for wife and husband. */
  divorce1792: "1792-09-20",
  /** Sonthonax proclaims freedom in the North Province of Saint-Domingue. */
  sonthonax1793: "1793-08-29",
  /** The Convention abolishes slavery in every French colony. */
  abolition1794: "1794-02-04",
  /** Victor Hugues lands in Guadeloupe with the decree of abolition. */
  hugues1794: "1794-06-02",
  /** Bonaparte's decree (arrêté) restores slavery in Guadeloupe. It was proclaimed on the island in May 1803. */
  restored1802: "1802-07-16",
  /** Dessalines declares the independence of Haiti at Gonaïves. */
  haiti1804: "1804-01-01",
  /** The Civil Code: a wife owes her husband obedience. */
  code1804: "1804-03-21",
  /** The "infamous decree" limits Jewish trade, lending, and moving house for ten years. */
  decree1808: "1808-03-17",
  /** The Bonald law abolishes divorce. */
  divorce1816: "1816-05-08",
  /** The 1808 decree runs out and is not renewed. */
  lapsed1818: "1818-03-17",
  /** The Second Republic abolishes slavery in every French colony. */
  abolition1848: "1848-04-27",
} as const satisfies Record<string, IsoDate>;

export type LawId = keyof typeof LAWS;

export type Group = "faith" | "color" | "enslaved" | "women";

export type LaneId =
  | "protestants"
  | "sephardim"
  | "ashkenazim"
  | "freeColor"
  | "enslavedSD"
  | "enslavedGP"
  | "enslavedMQ"
  | "womenCivil"
  | "womenVote";

/** One step of a lane: from `law` on (or from the start, with no law), the group had `status`. */
export type LaneStep = Step & { law: LawId | null };

export type Lane = { id: LaneId; group: Group; steps: readonly LaneStep[] };

/** Where the grid starts and ends. */
export const START: IsoDate = "1785-01-01";
export const END: IsoDate = "1850-12-31";

/** A window of the grid, from one date to another. */
export type Range = { from: IsoDate; to: IsoDate };

export const WHOLE: Range = { from: START, to: END };
/** The revolutionary years and the Consulate, where most of the changes crowd together. */
export const REVOLUTION: Range = { from: "1787-01-01", to: "1810-12-31" };

const begin = (status: Status): LaneStep => ({ from: START, status, law: null });
const at = (law: LawId, status: Status): LaneStep => ({ from: LAWS[law], status, law });

/**
 * Who had which rights, by group. "equal" means the same rights in law as other French people
 * in the same position: for women, that would mean the same as men, which never happened in this
 * period. Saint-Domingue's two lanes become "independent" with Haiti in 1804.
 */
export const LANES: readonly Lane[] = [
  { id: "protestants", group: "faith", steps: [begin("limited"), at("edict1787", "limited"), at("protestants1789", "equal")] },
  { id: "sephardim", group: "faith", steps: [begin("limited"), at("sephardim1790", "equal")] },
  {
    id: "ashkenazim",
    group: "faith",
    steps: [begin("limited"), at("jews1791", "equal"), at("decree1808", "limited"), at("lapsed1818", "equal")],
  },
  {
    id: "freeColor",
    group: "color",
    steps: [
      begin("limited"),
      at("freeColor1791", "limited"),
      at("revoked1791", "limited"),
      at("law1792", "equal"),
      at("haiti1804", "independent"),
    ],
  },
  {
    id: "enslavedSD",
    group: "enslaved",
    steps: [begin("none"), at("sonthonax1793", "equal"), at("abolition1794", "equal"), at("haiti1804", "independent")],
  },
  {
    id: "enslavedGP",
    group: "enslaved",
    steps: [begin("none"), at("hugues1794", "equal"), at("restored1802", "none"), at("abolition1848", "equal")],
  },
  { id: "enslavedMQ", group: "enslaved", steps: [begin("none"), at("abolition1848", "equal")] },
  {
    id: "womenCivil",
    group: "women",
    steps: [begin("limited"), at("divorce1792", "limited"), at("code1804", "limited"), at("divorce1816", "limited")],
  },
  { id: "womenVote", group: "women", steps: [begin("none")] },
];

export const GROUPS: readonly Group[] = ["faith", "color", "enslaved", "women"];

/** Every law in the grid, in date order: the stops of the timeline under it. */
export const STOPS: readonly LawId[] = (Object.keys(LAWS) as LawId[]).sort((a, b) => dayNumber(LAWS[a]) - dayNumber(LAWS[b]));

/** The lanes whose status or law changes on `law`'s date. */
export function changedBy(law: LawId): LaneId[] {
  return LANES.filter((l) => l.steps.some((s) => s.law === law)).map((l) => l.id);
}

/** Where `date` falls in `range`, from 0 to 1, clamped. */
export function fractionIn(range: Range, date: IsoDate): number {
  const a = dayNumber(range.from), b = dayNumber(range.to);
  return Math.max(0, Math.min(1, (dayNumber(date) - a) / (b - a)));
}

/** A lane's bars inside `range`, as fractions of its width. */
export function barsIn(lane: Lane, range: Range): (Segment<LaneStep> & { left: number; width: number })[] {
  const a = dayNumber(range.from), b = dayNumber(range.to);
  return segments(lane.steps, range.to)
    .filter((s) => s.to > a)
    .map((s) => {
      const from = Math.max(s.from, a);
      return { ...s, from, left: (from - a) / (b - a), width: (s.to - from) / (b - a) };
    });
}

/** The years to label under the grid: every `every` years inside `range`. */
export function yearTicks(range: Range, every: number): number[] {
  const first = Math.ceil(Number(range.from.slice(0, 4)) / every) * every;
  const last = Number(range.to.slice(0, 4));
  const out: number[] = [];
  for (let y = first; y <= last; y += every) out.push(y);
  return out;
}
