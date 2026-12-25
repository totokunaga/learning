import type { LonLat } from "../../../geo/project";
import type { ProvinceId } from "../newOrder/france1790";

/**
 * The Great Fear of 20 July to 6 August 1789 started in half a dozen places at once (Bercé 1990,
 * after Lefebvre 1932). Each start is kept with what set it off and the directions accounts give for
 * its spread. Only the Soissonnais start has clock times.
 */
export type StartId = "franche-comte" | "ruffec" | "soissonnais" | "beauvaisis" | "maine" | "nantes";
export const STARTS: readonly StartId[] = ["franche-comte", "soissonnais", "beauvaisis", "maine", "nantes", "ruffec"];

/** A place on the map, and the clock time a source gives for the news arriving there, as "HH:MM" on a day of 1789. */
export type Stop = { id: string; at: LonLat; day?: number; time?: string };

export type Start = {
  origin: Stop;
  /** Places the accounts say the fear reached from this start, as the ends of arrows from the origin or from the stop before. */
  toward: readonly Stop[];
  /** Arrows run from one stop to the next instead of each fanning out from the origin. */
  chain?: true;
};

export const START: Readonly<Record<StartId, Start>> = {
  // The powder explosion at the château of Quincey, night of 19 to 20 July. The fear went south down the
  // Saône and Rhône to Provence, east to the Alps, and west to the centre (English Wikipedia).
  "franche-comte": {
    origin: { id: "quincey", at: [6.186, 47.613] },
    toward: [
      { id: "provence", at: [5.2, 43.7] },
      { id: "alps", at: [6.55, 45.0] },
      { id: "centre", at: [2.4, 47.0] },
    ],
  },
  // Begging friars taken for brigands. The fear reached the Pyrenees, Berry, and Auvergne (English Wikipedia).
  ruffec: {
    origin: { id: "ruffec", at: [0.199, 46.029] },
    toward: [
      { id: "pyrenees", at: [0.6, 43.05] },
      { id: "berry", at: [2.2, 46.9] },
      { id: "auvergne", at: [3.0, 45.6] },
    ],
  },
  // Ramsay (1992): dawn at Béthisy-Saint-Pierre, 8:30 at Crépy, 13:30 at Soissons. The date is not known.
  soissonnais: {
    origin: { id: "bethisy", at: [2.796, 49.303] },
    toward: [
      { id: "crepy", at: [2.888, 49.234], time: "08:30" },
      { id: "soissons", at: [3.324, 49.381], time: "13:30" },
    ],
    chain: true,
  },
  beauvaisis: { origin: { id: "beauvais", at: [2.08, 49.43] }, toward: [] },
  maine: { origin: { id: "le-mans", at: [0.199, 48.008] }, toward: [] },
  nantes: { origin: { id: "nantes", at: [-1.553, 47.218] }, toward: [] },
};

/** The provinces the fear mostly did not reach: Alsace, Lorraine, and Brittany (Goodwin 1970). */
export const SPARED: readonly ProvinceId[] = ["alsace", "lorraine", "brittany"];

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in kilometers. */
export function km(a: LonLat, b: LonLat): number {
  const [l1, p1] = [rad(a[0]), rad(a[1])];
  const [l2, p2] = [rad(b[0]), rad(b[1])];
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Minutes after midnight for "HH:MM". */
export const minutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
};

/** The slowest the news could have moved between two timed stops, in km/h, if it went in a straight line. */
export function pace(a: Stop, b: Stop): number {
  const dayGap = (b.day ?? 0) - (a.day ?? 0);
  const hours = (dayGap * 24 * 60 + minutes(b.time!) - minutes(a.time!)) / 60;
  return km(a.at, b.at) / hours;
}
