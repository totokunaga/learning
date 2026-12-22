/** Minutes after midnight. 8:30 in the morning is 510. */
export type Minute = number;
export const hm = (h: number, m = 0): Minute => h * 60 + m;
export const clock = (t: Minute) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

export type GroupId = "household" | "family" | "officers" | "ministers" | "experts" | "courtiers" | "ladies";

/** How many dots each group gets. A dot stands for a few people, not one. */
export const GROUP_SIZE: Record<GroupId, number> = {
  household: 4,
  family: 5,
  officers: 5,
  ministers: 4,
  experts: 2,
  courtiers: 16,
  ladies: 8,
};

export const GROUPS = Object.keys(GROUP_SIZE) as GroupId[];

/** 1 is at the king's side, 2 is in the same room, 3 is watching from the edges or the doorway. */
export type Ring = 1 | 2 | 3;

export type RoomId = "chamber" | "chapel" | "council" | "gardens" | "apartment" | "antechamber";

export type MomentId =
  | "petit-lever"
  | "entrees"
  | "grand-lever"
  | "mass"
  | "council"
  | "dinner"
  | "outdoors"
  | "apartment"
  | "supper"
  | "coucher";

export type Moment = {
  readonly id: MomentId;
  readonly at: Minute;
  readonly room: RoomId;
  readonly near: Partial<Record<GroupId, Ring>>;
  /** At the coucher, one courtier is chosen each night to hold the king's candlestick. */
  readonly candle?: true;
};

/**
 * A typical day of Louis XIV at Versailles, after the court moved there in 1682. Times follow the schedule
 * described from Saint-Simon's memoirs. Real days varied with the day of the week and the season.
 */
export const DAY: readonly Moment[] = [
  { id: "petit-lever", at: hm(8), room: "chamber", near: { household: 1 } },
  { id: "entrees", at: hm(8, 15), room: "chamber", near: { household: 1, family: 1, officers: 2 } },
  { id: "grand-lever", at: hm(8, 30), room: "chamber", near: { household: 1, family: 1, officers: 1, ministers: 2, courtiers: 3 } },
  { id: "mass", at: hm(10), room: "chapel", near: { family: 1, officers: 2, ministers: 2, courtiers: 3, ladies: 3 } },
  { id: "council", at: hm(11), room: "council", near: { ministers: 1 } },
  { id: "dinner", at: hm(13), room: "chamber", near: { household: 1, family: 2, courtiers: 3 } },
  { id: "outdoors", at: hm(14), room: "gardens", near: { experts: 1, officers: 1, courtiers: 2, ladies: 2 } },
  { id: "apartment", at: hm(19), room: "apartment", near: { family: 2, courtiers: 2, ladies: 1 } },
  { id: "supper", at: hm(22), room: "antechamber", near: { household: 1, family: 1, ladies: 2, courtiers: 3 } },
  { id: "coucher", at: hm(23), room: "chamber", near: { household: 1, officers: 2, courtiers: 3 }, candle: true },
];

export const DAY_START = DAY[0]!.at;
export const DAY_END = DAY.at(-1)!.at + 30;

/** The moment in progress at a time: the last one that has started. Before the first, the first. */
export function momentAt(t: Minute): Moment {
  let current = DAY[0]!;
  for (const m of DAY) if (m.at <= t) current = m;
  return current;
}

/** How many dots stand in a ring at a moment, counting the courtier who holds the candle at ring 1. */
export function crowdAt(m: Moment): Record<Ring, number> {
  const out: Record<Ring, number> = { 1: 0, 2: 0, 3: 0 };
  for (const g of GROUPS) {
    const ring = m.near[g];
    if (ring) out[ring] += GROUP_SIZE[g];
  }
  if (m.candle) {
    out[1] += 1;
    out[m.near.courtiers ?? 3] -= 1;
  }
  return out;
}

/** Each group keeps one slice of the circle, so its dots can move in and out along the same line. The slice from -110° to -70°, above the king, stays empty for the ring labels. */
const SECTOR: Record<GroupId, readonly [from: number, to: number]> = {
  household: [-70, -42],
  family: [-38, -8],
  officers: [2, 32],
  ministers: [37, 65],
  experts: [70, 90],
  courtiers: [95, 190],
  ladies: [195, 250],
};

export const RING_RADIUS: Record<Ring, number> = { 1: 52, 2: 98, 3: 142 };
const OFFSTAGE = 200;

export type Dot = { readonly key: string; readonly group: GroupId; readonly x: number; readonly y: number; readonly present: boolean; readonly candle: boolean };

/** Every dot's place around the king, who stands at (0, 0). Absent groups wait outside the circle. */
export function dotsAt(m: Moment): readonly Dot[] {
  return GROUPS.flatMap((g) => {
    const ring = m.near[g];
    const [from, to] = SECTOR[g];
    const n = GROUP_SIZE[g];
    return Array.from({ length: n }, (_, i) => {
      const candle = !!m.candle && g === "courtiers" && i === 0;
      const r = candle ? RING_RADIUS[1] : ring ? RING_RADIUS[ring] + (i % 2) * 12 - 6 : OFFSTAGE;
      const deg = candle ? 120 : from + ((to - from) * (i + 0.5)) / n;
      const a = (deg * Math.PI) / 180;
      return { key: `${g}${i}`, group: g, x: r * Math.cos(a), y: r * Math.sin(a), present: candle || !!ring, candle };
    });
  });
}
