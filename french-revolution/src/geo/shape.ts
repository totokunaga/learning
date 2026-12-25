import type { XY } from "./project";

export type Ring = readonly XY[];

/** Twice the signed area of a ring, positive when it runs clockwise on screen (y down). */
const signedArea2 = (r: Ring) => r.reduce((s, [x, y], i) => {
  const [x2, y2] = r[(i + 1) % r.length]!;
  return s + x * y2 - x2 * y;
}, 0);

export const ringArea = (r: Ring) => Math.abs(signedArea2(r)) / 2;

/** The area-weighted center of a ring. */
export function centroid(r: Ring): XY {
  const a = signedArea2(r);
  if (a === 0) return r[0] ?? [0, 0];
  let cx = 0, cy = 0;
  for (let i = 0; i < r.length; i++) {
    const [x, y] = r[i]!, [x2, y2] = r[(i + 1) % r.length]!;
    const f = x * y2 - x2 * y;
    cx += (x + x2) * f;
    cy += (y + y2) * f;
  }
  return [cx / (3 * a), cy / (3 * a)];
}

function distToSegment([px, py]: XY, [ax, ay]: XY, [bx, by]: XY) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** Douglas–Peucker on an open line: keeps the ends and every point farther than `tolerance` from the kept shape. */
export function simplifyLine(line: Ring, tolerance: number): XY[] {
  if (line.length < 3) return [...line];
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack: [number, number][] = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let worst = -1, far = 0;
    for (let i = a + 1; i < b; i++) {
      const d = distToSegment(line[i]!, line[a]!, line[b]!);
      if (d > far) [far, worst] = [d, i];
    }
    if (worst > 0 && far > tolerance) {
      keep[worst] = 1;
      stack.push([a, worst], [worst, b]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

/** Douglas–Peucker on a closed ring, split at its two most distant points so that it cannot collapse. */
export function simplifyRing(ring: Ring, tolerance: number): XY[] {
  const open = ring.length > 1 && ring[0]![0] === ring.at(-1)![0] && ring[0]![1] === ring.at(-1)![1] ? ring.slice(0, -1) : ring;
  if (open.length < 4) return [...open];
  let far = 0, split = 0;
  open.forEach((p, i) => {
    const d = Math.hypot(p[0] - open[0]![0], p[1] - open[0]![1]);
    if (d > far) [far, split] = [d, i];
  });
  const first = simplifyLine(open.slice(0, split + 1), tolerance);
  const second = simplifyLine([...open.slice(split), open[0]!], tolerance);
  return [...first, ...second.slice(1, -1)];
}

export type Rect = { x0: number; y0: number; x1: number; y1: number };

/** Cuts a line to the parts inside `rect` (Liang–Barsky on each segment). A line that leaves and comes back becomes two. */
export function clipLine(line: Ring, rect: Rect): XY[][] {
  const out: XY[][] = [];
  let current: XY[] | null = null;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i]!, [bx, by] = line[i + 1]!;
    const dx = bx - ax, dy = by - ay;
    let t0 = 0, t1 = 1;
    const edges: [number, number][] = [[-dx, ax - rect.x0], [dx, rect.x1 - ax], [-dy, ay - rect.y0], [dy, rect.y1 - ay]];
    let inside = true;
    for (const [p, q] of edges) {
      if (p === 0) {
        if (q < 0) inside = false;
      } else {
        const t = q / p;
        if (p < 0) t0 = Math.max(t0, t);
        else t1 = Math.min(t1, t);
      }
    }
    if (!inside || t0 > t1) {
      current = null;
      continue;
    }
    const start: XY = [ax + t0 * dx, ay + t0 * dy], end: XY = [ax + t1 * dx, ay + t1 * dy];
    if (!current || t0 > 0) {
      current = [start];
      out.push(current);
    }
    current.push(end);
    if (t1 < 1) current = null;
  }
  return out.filter((l) => l.length > 1);
}

/** Writes a number with one decimal and no leading zero: 0.5 → ".5", -0.5 → "-.5", 2.0 → "2". */
function num(tenths: number): string {
  const s = (Math.abs(tenths) / 10).toString().replace(/^0\./, ".");
  return tenths < 0 ? `-${s}` : s;
}

/**
 * A compact SVG path: one decimal, the first point absolute and the rest relative, so that a
 * thousand-unit map stays sharp to a tenth of a unit without drifting.
 */
export function encodePath(lines: readonly Ring[], closed: boolean): string {
  let d = "";
  const add = (n: string, glue: boolean) => (d += glue && !n.startsWith("-") ? ` ${n}` : n);
  for (const line of lines) {
    const pts = line.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)] as const);
    const kept = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1]![0] || p[1] !== pts[i - 1]![1]);
    if (kept.length < (closed ? 3 : 2)) continue;
    kept.forEach(([x, y], i) => {
      const [px, py] = i === 0 ? [0, 0] : kept[i - 1]!;
      if (i < 2) d += i === 0 ? "M" : "l";
      add(num(x - px), i > 1);
      add(num(y - py), true);
    });
    if (closed) d += "z";
  }
  return d;
}

/** Reads back the paths that `encodePath` and `pathOf` write: M, L, l, and Z commands. */
export function parsePath(d: string): XY[][] {
  const rings: XY[][] = [];
  let ring: XY[] = [];
  let cmd = "M";
  let pos: XY = [0, 0];
  const tokens = d.match(/[MLlZz]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]!;
    if (/[Zz]/.test(tok)) continue;
    if (/[MLl]/.test(tok)) {
      cmd = tok;
      continue;
    }
    const x = Number(tok), y = Number(tokens[++i]);
    if (cmd === "M") {
      if (ring.length) rings.push(ring);
      pos = [x, y];
      ring = [pos];
      cmd = "L";
    } else {
      pos = cmd === "l" ? [pos[0] + x, pos[1] + y] : [x, y];
      ring.push(pos);
    }
  }
  if (ring.length) rings.push(ring);
  return rings;
}

/** Whether `p` is inside an odd number of `rings`, as SVG's evenodd fill draws them. */
export function insideEvenOdd(rings: readonly Ring[], [px, py]: XY): boolean {
  let inside = false;
  for (const r of rings)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i]!, [xj, yj] = r[j]!;
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
  return inside;
}
