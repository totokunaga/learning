import type { Bi } from "../../../i18n";
import { dayNumber, type IsoDate } from "../../../geo/dates";
import type { LonLat } from "../../../geo/project";

/** A moment on the clock. `hh` runs from 0 to 23. */
export type Clock = { date: IsoDate; hh: number; mm: number };

/** Who moved where during a step, drawn as an arrow. */
export type Move = { from: LonLat; to: LonLat; side: "attack" | "defend" | "neutral" };

/** One step of a day told hour by hour. Times are approximate unless `exact` says otherwise. */
export type Hour = {
  id: string;
  at: Clock;
  exact?: true;
  where: LonLat;
  place: Bi;
  moves: readonly Move[];
  title: Bi;
  what: Bi;
};

const minuteOf = (c: Clock) => dayNumber(c.date) * 1440 + c.hh * 60 + c.mm;

/** Minutes from `a` to `b`, negative if `b` comes first. */
export const minutesBetween = (a: Clock, b: Clock) => minuteOf(b) - minuteOf(a);

/**
 * The angles of a clock's hands at `now`, in degrees clockwise from twelve, counted from `start`
 * without wrapping, so that moving forward in time always turns the hands forward.
 */
export function hands(start: Clock, now: Clock): { hour: number; minute: number } {
  const base = (start.hh % 12) * 30 + start.mm * 0.5;
  const gone = minutesBetween(start, now);
  return { hour: base + gone * 0.5, minute: start.mm * 6 + gone * 6 };
}

/** "17:05", in the 24-hour style both languages use. */
export const clockText = (c: Clock) => `${c.hh}:${String(c.mm).padStart(2, "0")}`;

/** Day or night at that hour, for the clock face: night runs from 21:00 to 5:00 in late summer. */
export const isNight = (c: Clock) => c.hh >= 21 || c.hh < 5;

/** True when every step comes after the one before it. */
export const inOrder = (hours: readonly Hour[]) => hours.every((h, i) => i === 0 || minutesBetween(hours[i - 1]!.at, h.at) > 0);

/** A label's rough extent in screen pixels: x and y are its center. */
export type Box = { x: number; y: number; w: number; h: number };

/**
 * The rough box of a one-line label of `text` at `size` pixels, anchored at (x, y). Japanese and
 * other wide characters take about a full em, Latin letters a little over half.
 */
export function labelBox(text: string, size: number, x: number, y: number, anchor: "start" | "middle" | "end"): Box {
  const w = [...text].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.56), 0) * size;
  const cx = anchor === "middle" ? x : anchor === "start" ? x + w / 2 : x - w / 2;
  return { x: cx, y, w, h: size * 1.2 };
}

/** True when two boxes overlap. */
export const overlaps = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
