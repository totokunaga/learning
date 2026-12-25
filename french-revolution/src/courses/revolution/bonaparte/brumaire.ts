import type { LonLat } from "../../../geo/project";

/** The places of the coup, on today's map. The palace of Saint-Cloud burned in 1870; the point marks its site in the park. */
export const SPOTS = {
  victoire: [2.3372, 48.8757],
  tuileries: [2.3312, 48.8622],
  palaisBourbon: [2.3185, 48.8619],
  luxembourg: [2.3372, 48.8484],
  saintCloud: [2.2145, 48.8433],
} as const satisfies Record<string, LonLat>;

export type Spot = keyof typeof SPOTS;

/** The Council of Five Hundred's hall at Saint-Cloud, the Orangerie, at one moment. */
export type Hall = "closed" | "sitting" | "uproar" | "cleared" | "rump";

export type MomentId =
  | "ancientsVote"
  | "command"
  | "adjourned"
  | "resignations"
  | "opening"
  | "speech"
  | "orangerie"
  | "insignia"
  | "harangue"
  | "cleared"
  | "rump"
  | "oath";

/**
 * One moment of 18 and 19 Brumaire Year VIII, 9 and 10 November 1799. `hour` is on the clock of
 * its day, so 25.5 is 1:30 a.m. the next morning. Times are approximate: the accounts disagree by
 * up to an hour or two. `lucien` is null where the accounts do not place him.
 */
export type Moment = { id: MomentId; day: 18 | 19; hour: number; at: Spot; bonaparte: Spot; lucien: Spot | null; hall: Hall };

export const MOMENTS: readonly Moment[] = [
  { id: "ancientsVote", day: 18, hour: 7.5, at: "tuileries", bonaparte: "victoire", lucien: null, hall: "closed" },
  { id: "command", day: 18, hour: 9, at: "tuileries", bonaparte: "tuileries", lucien: null, hall: "closed" },
  { id: "adjourned", day: 18, hour: 11, at: "palaisBourbon", bonaparte: "tuileries", lucien: "palaisBourbon", hall: "closed" },
  { id: "resignations", day: 18, hour: 12.5, at: "luxembourg", bonaparte: "tuileries", lucien: "palaisBourbon", hall: "closed" },
  { id: "opening", day: 19, hour: 13.5, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "sitting" },
  { id: "speech", day: 19, hour: 15.5, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "sitting" },
  { id: "orangerie", day: 19, hour: 16, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "uproar" },
  { id: "insignia", day: 19, hour: 16.5, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "uproar" },
  { id: "harangue", day: 19, hour: 17, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "uproar" },
  { id: "cleared", day: 19, hour: 17.5, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "cleared" },
  { id: "rump", day: 19, hour: 21, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "rump" },
  { id: "oath", day: 19, hour: 26, at: "saintCloud", bonaparte: "saintCloud", lucien: "saintCloud", hall: "rump" },
];

/** Hours since midnight at the start of 18 Brumaire, for placing moments on one axis. */
export const hoursFromStart = (m: Moment) => (m.day - 18) * 24 + m.hour;

/** The clock face for a moment: the hand's angle in degrees from twelve, and whether it is after noon. */
export function clock(m: Moment): { angle: number; pm: boolean; nextDay: boolean } {
  const h = m.hour % 24;
  return { angle: ((h % 12) / 12) * 360, pm: h >= 12, nextDay: m.hour >= 24 };
}

/** The time as a 24-hour "HH:MM", such as "16:06". */
export function timeOfDay(m: Moment): string {
  const total = Math.round((m.hour % 24) * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
