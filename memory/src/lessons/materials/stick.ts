/** A point or a size in mm. x runs along the stick, y up from the gold edge, z out of the front face. */
export type Vec3 = { x: number; y: number; z: number };
export type Box3 = { min: Vec3; size: Vec3 };
type Axis = keyof Vec3;

/** One solid piece of a part, and how far it moves when the stick comes apart. */
export type Piece = { box: Box3; apart: Vec3 };

export type PartId = "board" | "chips" | "contacts" | "spd";

/** A DDR5 stick is 133.35 mm by 31.25 mm. The thickness is the DDR4 figure and only sets how the model looks. */
export const STICK_MM = { w: 133.35, h: 31.25, t: 1.2 } as const;

/** Layers of the board, front first. The front face is at z = 0. */
export const BOARD_LAYERS = ["coating", "copper", "fiberglass", "copper"] as const;
export type BoardLayer = (typeof BOARD_LAYERS)[number];
const LAYER_MM: Record<BoardLayer, number> = { coating: 0.03, copper: 0.035, fiberglass: 1.1 };

/** Notch in the gold edge, off center like on a real DDR5 stick. It is cut through the whole board. */
export const NOTCH: Box3 = { min: { x: 61.1, y: 0, z: -STICK_MM.t }, size: { x: 2.3, y: 3.9, z: STICK_MM.t } };

/** Contacts sit 0.85 mm apart, as on DDR4, which also has 288. */
export const CONTACT_PITCH_MM = 0.85;
export const FINGER_W_MM = 0.6;

const LAYER_GAP_MM = 14;
const CHIP_XS = [5.6, 19.9, 34.3, 48.6, 73.2, 87.5, 101.9, 116.2];
const CHIP = { y: 12.3, w: 11.6, h: 13.4, d: 1 };
const STRIP = { x: 4.1, h: 5.1, d: 0.04 };

const vec = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
const box = (min: Vec3, size: Vec3): Box3 => ({ min, size });

function boardSheets(): Piece[] {
  let z = 0;
  return BOARD_LAYERS.map((layer, i) => {
    z -= LAYER_MM[layer];
    return { box: box(vec(0, 0, z), vec(STICK_MM.w, STICK_MM.h, LAYER_MM[layer])), apart: vec(0, 0, -LAYER_GAP_MM * i) };
  });
}

const strip = (z: number) => box(vec(STRIP.x, 0, z), vec(STICK_MM.w - 2 * STRIP.x, STRIP.h, STRIP.d));

export const PARTS: Record<PartId, readonly Piece[]> = {
  board: boardSheets(),
  chips: CHIP_XS.map((x) => ({ box: box(vec(x, CHIP.y, 0), vec(CHIP.w, CHIP.h, CHIP.d)), apart: vec(0, 0, 24) })),
  contacts: [
    { box: strip(0), apart: vec(0, -12, 10) },
    { box: strip(-STICK_MM.t - STRIP.d), apart: vec(0, -12, -8) },
  ],
  spd: [{ box: box(vec(63.7, 18.3, 0), vec(6.5, 4.6, 0.6)), apart: vec(0, 0, 40) }],
};

export const PART_IDS = Object.keys(PARTS) as PartId[];

const vecOf = (f: (axis: Axis) => number): Vec3 => vec(f("x"), f("y"), f("z"));

export const placed = (piece: Piece, apart: boolean): Box3 =>
  apart ? box(vecOf((a) => piece.box.min[a] + piece.apart[a]), piece.box.size) : piece.box;

/** The smallest box around every piece of a part, assembled or taken apart. */
export function partBounds(id: PartId, apart: boolean): Box3 {
  const boxes = PARTS[id].map((p) => placed(p, apart));
  const min = vecOf((a) => Math.min(...boxes.map((b) => b.min[a])));
  const max = vecOf((a) => Math.max(...boxes.map((b) => b.min[a] + b.size[a])));
  return box(min, vecOf((a) => max[a] - min[a]));
}

/** While a part is picked, every other part fades so the picked one stands out. */
export const isFaded = (id: PartId, picked: PartId | null): boolean => picked !== null && id !== picked;

/** Left edge of each gold finger along one side. Fingers repeat every CONTACT_PITCH_MM and skip the notch. */
export function fingerXs(strip: Box3): number[] {
  const slots = Math.floor((strip.size.x - FINGER_W_MM) / CONTACT_PITCH_MM + 1e-9) + 1;
  return Array.from({ length: slots }, (_, i) => strip.min.x + i * CONTACT_PITCH_MM).filter(
    (x) => x + FINGER_W_MM <= NOTCH.min.x || x >= NOTCH.min.x + NOTCH.size.x,
  );
}

/** A box in the flat zoom pictures, in ZOOM_VIEW units. */
export type Box = { x: number; y: number; w: number; h: number };

export function contains(outer: Box, inner: Box): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

export type ZoomLevelId = "stick" | "chip" | "die" | "array" | "cell";

/** A real size and how sure the number is: "about 1 cm", "under 50 nm". */
export type Size = { nm: number; bound: "about" | "under" };

export type ZoomLevel = {
  id: ZoomLevelId;
  size: Size;
  /** The spot the next level zooms into, in ZOOM_VIEW units. The last level has none. */
  focus: Box | null;
};

export const ZOOM_VIEW = { w: 640, h: 300 } as const;

export const ZOOM_LEVELS: readonly ZoomLevel[] = [
  { id: "stick", size: { nm: 133_000_000, bound: "about" }, focus: { x: 212, y: 128, w: 44, h: 50 } },
  { id: "chip", size: { nm: 10_000_000, bound: "about" }, focus: { x: 214, y: 92, w: 212, h: 116 } },
  { id: "die", size: { nm: 10_000_000, bound: "about" }, focus: { x: 152, y: 100, w: 34, h: 26 } },
  { id: "array", size: { nm: 1_000, bound: "under" }, focus: { x: 290, y: 128, w: 56, h: 44 } },
  { id: "cell", size: { nm: 100, bound: "under" }, focus: null },
];

/** Picks the unit a ruler would use: "133 mm", "1 cm", "1 µm", "50 nm". */
export function formatNm(nm: number): string {
  const [value, unit] =
    nm >= 2e7 ? [nm / 1e6, "mm"] : nm >= 1e7 ? [nm / 1e7, "cm"] : nm >= 1e6 ? [nm / 1e6, "mm"] : nm >= 1e3 ? [nm / 1e3, "µm"] : [nm, "nm"];
  return `${Number(value.toPrecision(3))} ${unit}`;
}
