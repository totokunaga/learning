export type Box = { x: number; y: number; w: number; h: number };
export type Offset = { dx: number; dy: number };

/** One drawn shape of a part, and where it moves when the stick comes apart. */
export type Piece = { box: Box; apart: Offset };

export type PartId = "board" | "chips" | "contacts" | "spd";

export const STICK_VIEW = { w: 640, h: 392 } as const;

/** A DDR5 stick is 133.35 mm by 31.25 mm, so the board keeps that ratio. */
export const BOARD: Box = { x: 32, y: 150, w: 576, h: 135 };

/** Notch in the gold edge, off center like on a real DDR5 stick. */
export const NOTCH: Box = { x: 296, y: 268, w: 10, h: 17 };

/** Layers of the board, top first: green coating, copper, fiberglass, copper. */
export const BOARD_LAYERS = ["coating", "copper", "fiberglass", "copper"] as const;
export type BoardLayer = (typeof BOARD_LAYERS)[number];

const CHIP_XS = [56, 118, 180, 242, 348, 410, 472, 534];
const CHIP = { y: 174, w: 50, h: 58 };

export const PARTS: Record<PartId, readonly Piece[]> = {
  board: BOARD_LAYERS.map((_, i) => ({ box: BOARD, apart: { dx: 8 * i, dy: 16 * i } })),
  chips: CHIP_XS.map((x) => ({ box: { x, y: CHIP.y, w: CHIP.w, h: CHIP.h }, apart: { dx: 0, dy: -110 } })),
  contacts: [{ box: { x: 44, y: 263, w: 552, h: 22 }, apart: { dx: 0, dy: 78 } }],
  spd: [{ box: { x: 307, y: 186, w: 28, h: 20 }, apart: { dx: 0, dy: -168 } }],
};

export const PART_IDS = Object.keys(PARTS) as PartId[];

export function moved(box: Box, offset: Offset | null): Box {
  return offset ? { ...box, x: box.x + offset.dx, y: box.y + offset.dy } : box;
}

/** The smallest box around every piece of a part, assembled or taken apart. */
export function partBounds(id: PartId, apart: boolean): Box {
  const boxes = PARTS[id].map((p) => moved(p.box, apart ? p.apart : null));
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  return {
    x,
    y,
    w: Math.max(...boxes.map((b) => b.x + b.w)) - x,
    h: Math.max(...boxes.map((b) => b.y + b.h)) - y,
  };
}

export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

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
