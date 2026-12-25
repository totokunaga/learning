import type { LonLat } from "../../../geo/project";
import { clock, positionAt, type Minutes } from "./route";

/**
 * The flight of 20 to 21 June 1791, by the clock of 21 June. Times are from Lenotre (1905), who
 * worked from the trial depositions and the officers' own accounts, unless a comment says otherwise.
 */
export type PlaceId =
  | "tuileries"
  | "villette"
  | "bondy"
  | "laFerte"
  | "montmirail"
  | "chaintrix"
  | "chalons"
  | "sommeVesle"
  | "sainteMenehould"
  | "clermont"
  | "varennes"
  | "montmedy";

export const PLACES: Record<PlaceId, LonLat> = {
  tuileries: [2.327, 48.862],
  villette: [2.37, 48.883],
  bondy: [2.483, 48.902],
  laFerte: [3.127, 48.95],
  montmirail: [3.54, 48.872],
  chaintrix: [4.088, 48.89],
  chalons: [4.365, 48.957],
  sommeVesle: [4.583, 48.985],
  sainteMenehould: [4.897, 49.09],
  clermont: [5.072, 49.107],
  varennes: [5.033, 49.226],
  montmedy: [5.367, 49.52],
};

/** A time the travelers passed a place. `about` marks a time that an account gives roughly or that is worked out from the others. */
export type Pass = { place: PlaceId; time: Minutes; about: boolean };

const pass = (place: PlaceId, hhmm: string, about = true): Pass => ({ place, time: clock(hhmm), about });

/** The family's road: a hired coach across Paris, then the berline from La Villette. */
export const BERLINE: readonly Pass[] = [
  pass("tuileries", "00:30"), // the queen, last out of the palace (fr.wp)
  pass("villette", "02:30"), // into the berline at the barrier
  pass("bondy", "03:00"), // Fersen turns back
  pass("laFerte", "08:00"),
  pass("montmirail", "10:00"), // "between 9 and 10" (Picard's deposition)
  pass("chaintrix", "14:30", false),
  pass("chalons", "16:00"), // "a little after four"
  pass("sommeVesle", "18:00"), // worked out: 4 leagues from Châlons at about 3 leagues an hour
  pass("sainteMenehould", "20:00"), // left about 8 p.m.
  pass("clermont", "21:30"), // Damas's narrative
  pass("varennes", "22:50"), // Valory, riding ahead, came in at 10:45 p.m.
];

/** Drouet and Guillaume ride from Sainte-Menehould across the Argonne forest. They reached Varennes after the berline and before it moved on. */
export const DROUET: readonly Pass[] = [pass("sainteMenehould", "21:00", false), pass("varennes", "22:55")];

/** "I stopped the carriages at eleven o'clock in the evening" (Sauce, the town's procureur). */
export const STOPPED: Minutes = clock("23:00");

/** Choiseul's hussars at Pont-de-Somme-Vesle: there from about 11 a.m., told the king would come within two hours, gone "towards five or six in the evening" (Aubriot). */
export const ESCORT = { place: "sommeVesle" as PlaceId, arrived: clock("11:00"), expected: clock("13:00"), left: clock("17:30") };

/** Where the family meant to go: Bouillé's camp, about 50 km beyond Varennes. */
export const GOAL: PlaceId = "montmedy";

export const START: Minutes = BERLINE[0]!.time;
export const END: Minutes = STOPPED;

const stopsOf = (route: readonly Pass[]) => route.map((p) => ({ at: PLACES[p.place], time: p.time }));

/** The berline's position at `t`, and the stops it has passed, including the one it is at. */
export function berlineAt(t: Minutes) {
  const { at, arrived } = positionAt(stopsOf(BERLINE), t);
  return { at, passed: BERLINE.slice(0, arrived + 1) };
}

/** Drouet's position at `t`, or null before he sets off. */
export const drouetAt = (t: Minutes): LonLat | null => (t < DROUET[0]!.time ? null : positionAt(stopsOf(DROUET), t).at);

/** The road behind the berline at `t`: the stops it has passed, then where it is now. */
export function trail(t: Minutes): LonLat[] {
  const { at, passed } = berlineAt(t);
  return [...passed.map((p) => PLACES[p.place]), at];
}

export type EscortState = "notYet" | "waiting" | "gone";
export const escortAt = (t: Minutes): EscortState => (t < ESCORT.arrived ? "notYet" : t < ESCORT.left ? "waiting" : "gone");

/** How many hours behind the plan the berline reached the escort's post. */
export const hoursLate = (): number => (BERLINE.find((p) => p.place === ESCORT.place)!.time - ESCORT.expected) / 60;

/** The moments the stage narrates, each from its start time until the next one. */
export type MomentId = "coach" | "berline" | "road" | "expected" | "chalons" | "escortGone" | "noEscort" | "recognized" | "chase" | "waiting" | "stopped";

export const MOMENTS: readonly { id: MomentId; from: Minutes }[] = [
  { id: "coach", from: clock("00:30") },
  { id: "berline", from: clock("02:30") },
  { id: "road", from: clock("03:00") },
  { id: "expected", from: ESCORT.expected },
  { id: "chalons", from: clock("16:00") },
  { id: "escortGone", from: ESCORT.left },
  { id: "noEscort", from: clock("18:00") },
  { id: "recognized", from: clock("19:30") }, // Valory reached Sainte-Menehould at 7:30 p.m.
  { id: "chase", from: DROUET[0]!.time },
  { id: "waiting", from: clock("22:50") },
  { id: "stopped", from: STOPPED },
];

export function momentAt(t: Minutes): MomentId {
  let id = MOMENTS[0]!.id;
  for (const m of MOMENTS) if (m.from <= t) id = m.id;
  return id;
}
