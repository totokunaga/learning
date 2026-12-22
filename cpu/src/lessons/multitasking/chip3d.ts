/**
 * An AMD Ryzen 9 7950X package (Raphael, socket AM5), in millimeters.
 *
 * x and y are the top view of the 40 × 40 mm package, with the gold pin-1 triangle at the top left.
 * Pads, capacitors and dies come from `am5-measured.json`, which `scripts/measure-am5.py` measures
 * from Fritzchens Fritz's CC0 photos of a delidded Ryzen 7 7800X3D. That chip has one core die;
 * the 7950X adds a second one on the empty site, mirrored about the I/O die.
 * z is height above the bottom of the substrate.
 */
import measured from "./am5-measured.json";

export const PARTS = ["lid", "sealant", "solder", "ccd", "iod", "bumps", "underfill", "caps", "substrate", "pads"] as const;
export type PartId = (typeof PARTS)[number];

export const PACKAGE_MM = 40;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

export const rectSize = (r: Rect) => ({ w: r.x1 - r.x0, d: r.y1 - r.y0 });

/**
 * Heights in mm. The lid's top sits 3.7 mm above the die tops: Thermal Grizzly's AM5 replacement
 * lid is 2.0 mm above the dies and 1.7 mm lower than the stock one. The substrate, die, solder,
 * bump, capacitor and adhesive heights have no published source and are typical values.
 */
export const Z = {
  pad: 0.03,
  substrate: 1.2,
  bump: 0.07,
  die: 0.75,
  solder: 0.2,
  lidPlate: 3.5,
  cap: 0.35,
  sealant: 0.05,
} as const;

export const Z_TOP = {
  substrate: Z.substrate,
  bumps: Z.substrate + Z.bump,
  die: Z.substrate + Z.bump + Z.die,
  solder: Z.substrate + Z.bump + Z.die + Z.solder,
  lid: Z.substrate + Z.bump + Z.die + Z.solder + Z.lidPlate,
} as const;

/** The lid's cavity ceiling rests on the solder, so its skirt reaches down to the sealant on the substrate. */
export const LID_SKIRT = Z_TOP.solder - Z.substrate - Z.sealant;

export interface Die {
  readonly part: "ccd" | "iod";
  readonly rect: Rect;
}

const [iodRect, ccdRect] = measured.dies as [Rect, Rect];
const mirrorX = (r: Rect, about: number): Rect => ({ ...r, x0: 2 * about - r.x1, x1: 2 * about - r.x0 });

export const DIES: readonly Die[] = [
  { part: "iod", rect: iodRect },
  { part: "ccd", rect: ccdRect },
  { part: "ccd", rect: mirrorX(ccdRect, (iodRect.x0 + iodRect.x1) / 2) },
];

export const CAPS: readonly Rect[] = measured.caps.map(([x = 0, y = 0, w = 0, d = 0]) => ({
  x0: x - w / 2,
  y0: y - d / 2,
  x1: x + w / 2,
  y1: y + d / 2,
}));

/** Epoxy that fills the gap under each die and shows as a gray rim around it in the photo. */
export const UNDERFILL_MARGIN = 0.35;

/** Pitch and diameter of the solder bumps under each die. */
export const BUMP = { pitch: 0.15, diameter: 0.08 } as const;

/** Centers of a square grid of bumps that fits inside a die's footprint. */
export function bumpGrid(r: Rect, pitch = BUMP.pitch): Point[] {
  const { w, d } = rectSize(r);
  const nx = Math.floor(w / pitch);
  const ny = Math.floor(d / pitch);
  const ox = r.x0 + (w - (nx - 1) * pitch) / 2;
  const oy = r.y0 + (d - (ny - 1) * pitch) / 2;
  const out: Point[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push({ x: ox + i * pitch, y: oy + j * pitch });
  return out;
}

export const PADS: readonly Point[] = measured.pads.map(([x = 0, y = 0]) => ({ x, y }));
/** Median pad size from the same photo. */
export const PAD_SIZE = { w: 0.54, d: 0.73 } as const;

/** Half-circle keying notches on the top and bottom edges, and the pin-1 triangle. */
export const KEY_NOTCHES: readonly { readonly at: Point; readonly r: number }[] = [
  { at: { x: 17.2, y: 0 }, r: 1.3 },
  { at: { x: 17.2, y: PACKAGE_MM }, r: 1.3 },
];
export const PIN1_TRIANGLE = 2.45;

const LID_EDGE = 1.12;
/** Distance from each package edge to the bottom of that side's notches, measured on the photo. */
const NOTCH_DEPTH = { top: 5.45, right: 5.45, bottom: 5.55, left: 5.67 } as const;
const OUTER_RADIUS = 4;
const NOTCH_RADIUS = 0.6;
/** Spans of the two notches on each side, measured along the edge from the top-left corner. */
const NOTCHES_TOP = [
  [8.0, 18.2],
  [21.8, 32.0],
] as const;
const NOTCHES_SIDE = [
  [8.0, 16.0],
  [24.0, 32.0],
] as const;

type Corner = { readonly p: Point; readonly r: number };

/** Corners of the lid outline, clockwise in the top view, each with its fillet radius. */
function lidCorners(edge: number, outerRadius: number): Corner[] {
  const lo = edge;
  const hi = PACKAGE_MM - edge;
  const t = NOTCH_DEPTH.top;
  const r = PACKAGE_MM - NOTCH_DEPTH.right;
  const b = PACKAGE_MM - NOTCH_DEPTH.bottom;
  const l = NOTCH_DEPTH.left;
  const c = (x: number, y: number, radius = NOTCH_RADIUS): Corner => ({ p: { x, y }, r: radius });
  const top = NOTCHES_TOP.flatMap(([a, z]) => [c(a, lo), c(a, t), c(z, t), c(z, lo)]);
  const right = NOTCHES_SIDE.flatMap(([a, z]) => [c(hi, a), c(r, a), c(r, z), c(hi, z)]);
  const bottom = [...NOTCHES_TOP].reverse().flatMap(([a, z]) => [c(z, hi), c(z, b), c(a, b), c(a, hi)]);
  const left = [...NOTCHES_SIDE].reverse().flatMap(([a, z]) => [c(lo, z), c(l, z), c(l, a), c(lo, a)]);
  return [
    c(lo, lo, outerRadius),
    ...top,
    c(hi, lo, outerRadius),
    ...right,
    c(hi, hi, outerRadius),
    ...bottom,
    c(lo, hi, outerRadius),
    ...left,
  ];
}

/** Replaces each corner with an arc of its radius, clamped to half of the shorter neighboring edge. */
export function filletPolygon(corners: readonly Corner[], steps = 6): Point[] {
  const out: Point[] = [];
  corners.forEach(({ p, r }, i) => {
    const prev = corners[(i + corners.length - 1) % corners.length]!.p;
    const next = corners[(i + 1) % corners.length]!.p;
    const lenIn = Math.hypot(p.x - prev.x, p.y - prev.y);
    const lenOut = Math.hypot(next.x - p.x, next.y - p.y);
    const u = { x: (prev.x - p.x) / lenIn, y: (prev.y - p.y) / lenIn };
    const v = { x: (next.x - p.x) / lenOut, y: (next.y - p.y) / lenOut };
    const half = Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y))) / 2;
    const rr = Math.min(r, (Math.min(lenIn, lenOut) / 2) * Math.tan(half));
    const along = rr / Math.tan(half);
    const a = { x: p.x + u.x * along, y: p.y + u.y * along };
    const b = { x: p.x + v.x * along, y: p.y + v.y * along };
    const bis = Math.hypot(u.x + v.x, u.y + v.y);
    const toCenter = rr / Math.sin(half);
    const center = { x: p.x + ((u.x + v.x) / bis) * toCenter, y: p.y + ((u.y + v.y) / bis) * toCenter };
    const start = Math.atan2(a.y - center.y, a.x - center.x);
    let sweep = Math.atan2(b.y - center.y, b.x - center.x) - start;
    if (sweep > Math.PI) sweep -= 2 * Math.PI;
    if (sweep < -Math.PI) sweep += 2 * Math.PI;
    for (let k = 0; k <= steps; k++) {
      const ang = start + (sweep * k) / steps;
      out.push({ x: center.x + rr * Math.cos(ang), y: center.y + rr * Math.sin(ang) });
    }
  });
  return out;
}

export const LID_OUTLINE: readonly Point[] = filletPolygon(lidCorners(LID_EDGE, OUTER_RADIUS));
/**
 * The smooth raised top of the lid. Around it, a textured flange about 1.9 mm wide runs along
 * the outer edge and over the feet, a step lower.
 */
export const LID_PLATEAU: readonly Point[] = filletPolygon(lidCorners(3.0, 2.5));
/** The recess under the lid, from the photo of its underside. */
export const LID_CAVITY: Rect = { x0: 6, y0: 6, x1: 34, y1: 34 };
/** The gold-plated patch inside the cavity that the solder bonds to. */
export const LID_GOLD: Rect = { x0: 7.1, y0: 7.1, x1: 32.9, y1: 32.9 };

/** Adhesive dots that glue the lid's eight feet to the substrate, from the delidded photo. */
export const SEALANT: readonly { readonly at: Point; readonly r: number }[] = [
  { at: { x: 4.4, y: 5.4 }, r: 1.5 },
  { at: { x: 35.6, y: 5.4 }, r: 1.5 },
  { at: { x: 4.4, y: 35.9 }, r: 1.5 },
  { at: { x: 35.6, y: 35.9 }, r: 1.5 },
  { at: { x: 20, y: 4.3 }, r: 1.1 },
  { at: { x: 20, y: 37.2 }, r: 1.1 },
  { at: { x: 3.4, y: 21 }, r: 1.1 },
  { at: { x: 36.6, y: 21 }, r: 1.1 },
];

export function insidePolygon(pt: Point, poly: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > pt.y !== b.y > pt.y && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export const insideRect = (pt: Point, r: Rect) => pt.x >= r.x0 && pt.x <= r.x1 && pt.y >= r.y0 && pt.y <= r.y1;

/** How many steps each part lifts away from the substrate when the package is pulled apart. */
export const LAYER: Record<PartId, number> = {
  pads: -1,
  substrate: 0,
  caps: 0,
  sealant: 0.4,
  underfill: 0.6,
  bumps: 1.3,
  ccd: 2,
  iod: 2,
  solder: 3,
  lid: 4.5,
};

/** Millimeters between neighboring layers at full explode. */
export const EXPLODE_GAP = 4;

export const liftOf = (part: PartId, amount: number) => LAYER[part] * EXPLODE_GAP * Math.min(1, Math.max(0, amount));
