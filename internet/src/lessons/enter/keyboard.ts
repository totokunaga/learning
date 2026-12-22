/**
 * A phone keyboard and the touch sensor under it, in one coordinate system (SVG user units).
 *
 * The sensor is a grid of transparent drive lines (columns) and sense lines (rows). A finger
 * near a crossing lowers the capacitance there. The touch controller reads every crossing,
 * takes the weighted center of the ones that changed, and reports one point. The keyboard
 * software then looks that point up in its layout table.
 */

export type Point = { readonly x: number; readonly y: number };

export type KeyAction =
  | { readonly kind: "char"; readonly char: string }
  | { readonly kind: "space" }
  | { readonly kind: "backspace" }
  | { readonly kind: "enter" };

export type Key = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly action: KeyAction;
};

export const BOARD = { width: 400, height: 224 } as const;

const PITCH_X = 40;
const PITCH_Y = 54;
const KEY_W = 36;
const KEY_H = 46;
const TOP = 8;

const charRow = (row: number, x0: number, chars: string): Key[] =>
  [...chars].map((char, i) => ({
    id: char,
    x: x0 + i * PITCH_X,
    y: TOP + row * PITCH_Y,
    w: KEY_W,
    h: KEY_H,
    action: { kind: "char", char },
  }));

const wide = (id: string, row: number, x: number, w: number, action: KeyAction): Key => ({
  id,
  x,
  y: TOP + row * PITCH_Y,
  w,
  h: KEY_H,
  action,
});

/** A URL keyboard: letters, the three marks a web address needs, space, and Enter. */
export const KEYS: readonly Key[] = [
  ...charRow(0, 2, "qwertyuiop"),
  ...charRow(1, 22, "asdfghjkl"),
  ...charRow(2, 62, "zxcvbnm"),
  wide("backspace", 2, 342, 56, { kind: "backspace" }),
  ...charRow(3, 2, ":/."),
  wide("space", 3, 122, 156, { kind: "space" }),
  wide("enter", 3, 282, 116, { kind: "enter" }),
];

/** The key under a point. Each key also owns half of the gap around it, so a tap between two keys still counts. */
export function keyAt(p: Point): Key | null {
  const gx = (PITCH_X - KEY_W) / 2;
  const gy = (PITCH_Y - KEY_H) / 2;
  return KEYS.find((k) => p.x >= k.x - gx && p.x < k.x + k.w + gx && p.y >= k.y - gy && p.y < k.y + k.h + gy) ?? null;
}

export const keyCenter = (k: Key): Point => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });

/** The sensor grid: 20 drive lines across and 11 sense lines down, 20 units apart. */
export const GRID = { cols: 20, rows: 11, pitch: 20, x0: 10, y0: 12 } as const;

export const crossing = (row: number, col: number): Point => ({ x: GRID.x0 + col * GRID.pitch, y: GRID.y0 + row * GRID.pitch });

/** How far a fingertip's effect spreads, in units. A fingertip covers several crossings at once. */
const SPREAD = 13;
/** Changes smaller than this are noise, and the controller ignores them. */
export const THRESHOLD = 0.08;

/** The drop in capacitance at every crossing, from 0 (no change) to 1 (finger right on top), as rows of columns. */
export function senseGrid(finger: Point): number[][] {
  return Array.from({ length: GRID.rows }, (_, row) =>
    Array.from({ length: GRID.cols }, (_, col) => {
      const c = crossing(row, col);
      const v = Math.exp(-((c.x - finger.x) ** 2 + (c.y - finger.y) ** 2) / (2 * SPREAD ** 2));
      return v < THRESHOLD ? 0 : v;
    }),
  );
}

/** The point the touch controller reports: the center of the changed crossings, weighted by how much each changed. */
export function centroid(grid: readonly (readonly number[])[]): Point | null {
  let sum = 0;
  let x = 0;
  let y = 0;
  grid.forEach((cells, row) =>
    cells.forEach((v, col) => {
      const c = crossing(row, col);
      sum += v;
      x += v * c.x;
      y += v * c.y;
    }),
  );
  return sum === 0 ? null : { x: x / sum, y: y / sum };
}

export const changedCount = (grid: readonly (readonly number[])[]) => grid.flat().filter((v) => v > 0).length;

/** What one tap does to the text in the address bar. */
export function applyKey(text: string, key: Key | null): string {
  if (!key) return text;
  switch (key.action.kind) {
    case "char":
      return text + key.action.char;
    case "space":
      return `${text} `;
    case "backspace":
      return text.slice(0, -1);
    case "enter":
      return text;
  }
}

/** Where a finger lands to type `text`, a little off each key's center the way a real thumb is. */
export function tapsFor(text: string): Point[] {
  const wobble = [
    [5, -6],
    [-7, 4],
    [3, 8],
    [-4, -5],
    [8, 2],
  ] as const;
  const ids = [...text].map((ch) => (ch === " " ? "space" : ch)).concat("enter");
  return ids.map((id, i) => {
    const key = KEYS.find((k) => k.id === id);
    if (!key) throw new Error(`no key for ${id}`);
    const c = keyCenter(key);
    const [dx, dy] = wobble[i % wobble.length]!;
    return { x: c.x + dx, y: c.y + dy };
  });
}
