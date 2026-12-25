import type { LonLat } from "../../../geo/project";

/** A time in minutes after midnight at the start of the first day. 25 * 60 is 1 a.m. on the next day. */
export type Minutes = number;

/** `hh:mm` on the first day, or on the next day with `next`, as minutes. */
export const clock = (hhmm: string, next = false): Minutes => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return (next ? 24 * 60 : 0) + h * 60 + m;
};

/** "1:30 a.m." or "午前1時30分". */
export function formatClock(t: Minutes, lang: "en" | "ja"): string {
  const day = ((Math.round(t) % 1440) + 1440) % 1440;
  const h = Math.floor(day / 60), m = day % 60;
  if (lang === "ja") return `${h < 12 ? "午前" : "午後"}${h % 12}時${m ? `${m}分` : ""}`;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
}

/** Where a traveler is at time `t`, moving in a straight line from each stop to the next at an even pace. */
export function positionAt(stops: readonly { at: LonLat; time: Minutes }[], t: Minutes): { at: LonLat; leg: number; arrived: number } {
  if (!stops.length) throw new Error("a route needs a stop");
  const first = stops[0]!, last = stops.at(-1)!;
  if (t <= first.time) return { at: first.at, leg: 0, arrived: 0 };
  if (t >= last.time) return { at: last.at, leg: stops.length - 1, arrived: stops.length - 1 };
  const i = stops.findIndex((s) => s.time > t);
  const [a, b] = [stops[i - 1]!, stops[i]!];
  const f = (t - a.time) / (b.time - a.time);
  return { at: [a.at[0] + f * (b.at[0] - a.at[0]), a.at[1] + f * (b.at[1] - a.at[1])], leg: i - 1, arrived: i - 1 };
}
