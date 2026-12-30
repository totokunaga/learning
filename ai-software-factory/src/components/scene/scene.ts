import type { Bi, Lang } from "../../i18n";
import type { Shape } from "./shapes";

/** Every scene is this wide. It fits a phone with labels that can still be read. */
export const WIDTH = 360;
export const LABEL_SIZE = 11;

export type Tone = "person" | "agent" | "check" | "good" | "bad" | "warn" | "plain" | "muted";
/** A small sign on an icon, so that color is never the only cue. */
export type Mark = "pass" | "fail" | "ask";

/** Where one thing is and how it looks at one moment. `x` and `y` are its center. */
export type Pose = { x: number; y: number; shown: boolean; tone: Tone; mark?: Mark; label?: Bi };

export type Prop = Omit<Pose, "shown"> & {
  id: string;
  shape: Shape;
  size: number;
  /** False for a thing that appears later. */
  shown?: boolean;
  /** Seconds to wait before each move, so that a crowd arrives one by one. */
  delay?: number;
};

/** One moment of the story. `move` holds only what changes. */
export type Beat = { caption: Bi; move: Readonly<Record<string, Partial<Pose>>> };

export type Zone = { x: number; y: number; w: number; h: number; label: Bi };
export type Picture = {
  height: number;
  props: readonly Prop[];
  /** Lines that things travel along, as x1, y1, x2, y2. */
  tracks?: readonly (readonly [number, number, number, number])[];
  zones?: readonly Zone[];
};
export type Scene = Picture & { title: Bi; beats: readonly Beat[] };

export type Poses = Readonly<Record<string, Pose>>;

/** Everything's pose after the moves of beats 0 to `at`. */
export function posesAt({ props, beats }: Pick<Scene, "props" | "beats">, at: number): Poses {
  return Object.fromEntries(
    props.map(({ id, x, y, shown = true, tone, mark, label }) => {
      const start: Pose = { x, y, shown, tone, mark, label };
      return [id, beats.slice(0, at + 1).reduce<Pose>((pose, b) => ({ ...pose, ...b.move[id] }), start)];
    }),
  );
}

const READING: Readonly<Record<Lang, number>> = { en: 55, ja: 120 };

/** Milliseconds to watch a move and read its caption. */
export const beatMs = (caption: Bi, lang: Lang) => 1000 + caption[lang].length * READING[lang];

type Rect = { x1: number; y1: number; x2: number; y2: number };

/** A guess at the width of text, wide enough for both alphabets. */
const textWidth = (s: string, size: number) => [...s].reduce((w, c) => w + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.56), 0) * size;

export const labelY = (size: number) => size / 2 + LABEL_SIZE + 2;

/** The icon and, if it has one, its label. */
export function extent(prop: Prop, pose: Pose, lang: Lang): readonly Rect[] {
  const half = prop.size / 2;
  const icon = { x1: pose.x - half, y1: pose.y - half, x2: pose.x + half, y2: pose.y + half };
  if (!pose.label) return [icon];
  const w = textWidth(pose.label[lang], LABEL_SIZE) / 2;
  const base = pose.y + labelY(prop.size);
  return [icon, { x1: pose.x - w, y1: base - LABEL_SIZE, x2: pose.x + w, y2: base + 3 }];
}
