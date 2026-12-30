import type { Bi } from "../../i18n";
import type { Prop, Tone } from "./scene";
import type { Shape } from "./shapes";

/** Most scenes have a row of stations, with the work passing above them. */
export const STATION_Y = 92;
export const ABOVE = 46;
export const LINE_HEIGHT = 134;

const STATION_TONE: Partial<Record<Shape, Tone>> = { person: "person", agent: "agent", check: "check" };

export const station = (id: string, shape: Shape, x: number, label: Bi, more?: Partial<Prop>): Prop => ({
  id, shape, x, y: STATION_Y, size: 38, label, tone: STATION_TONE[shape] ?? "plain", ...more,
});

export const token = (id: string, shape: Shape, x: number, more?: Partial<Prop>): Prop => ({
  id, shape, x, y: ABOVE, size: 24, tone: "plain", ...more,
});

export const PERSON: Bi = { en: "Person", ja: "人" };
export const AGENT: Bi = { en: "Agent", ja: "エージェント" };
export const CHECK: Bi = { en: "Check", ja: "チェック" };
