import { BOARD, KINDS, partBox, pinDef, pinPoint, type Box, type Circuit, type PinRef, type Point, type Side } from "./circuit";

/** One end of a wire: the pin, the side of the part it sits on, and its index among that part's pins on the same side. */
export type End = { at: Point; side: Side; index: number };

/** How far a wire runs straight out of a pin before it turns. */
const STUB = 10;
const OUT: Record<Side, Point> = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } };
const across = (s: Side) => s === "left" || s === "right";

const flip = (p: Point): Point => ({ x: p.y, y: p.x });
const flipBox = (b: Box): Box => ({ x: b.y, y: b.x, w: b.h, h: b.w });
const FLIP_SIDE: Record<Side, Side> = { left: "top", right: "bottom", top: "left", bottom: "right" };
const flipEnd = (e: End): End => ({ at: flip(e.at), side: FLIP_SIDE[e.side], index: e.index });

/** True when an axis-aligned segment runs through the inside of a box. */
function cuts(p: Point, q: Point, b: Box): boolean {
  const [x0, x1] = [Math.min(p.x, q.x), Math.max(p.x, q.x)];
  const [y0, y1] = [Math.min(p.y, q.y), Math.max(p.y, q.y)];
  return x0 < b.x + b.w - 1 && x1 > b.x + 1 && y0 < b.y + b.h - 1 && y1 > b.y + 1;
}

function hits(points: readonly Point[], boxes: readonly Box[]): number {
  let n = 0;
  for (let i = 2; i < points.length - 2; i++) for (const b of boxes) if (cuts(points[i - 1]!, points[i]!, b)) n++;
  return n;
}

const stubOf = (e: End): Point => ({ x: e.at.x + OUT[e.side].x * STUB, y: e.at.y + OUT[e.side].y * STUB });

/** Picks the route that cuts through the fewest parts. Earlier candidates win ties. */
function best(candidates: readonly Point[][], boxes: readonly Box[]): Point[] {
  let pick = candidates[0]!;
  let score = Infinity;
  for (const c of candidates) {
    const s = hits(c, boxes);
    if (s < score) [pick, score] = [c, s];
  }
  return pick;
}

/** Both pins face left or right. The wire runs out, along one vertical, and back in. */
function across2(a: End, b: End, boxes: readonly Box[], bounds: Box): Point[] {
  const [sa, sb] = [stubOf(a), stubOf(b)];
  const ends = [
    { e: a, s: sa },
    { e: b, s: sb },
  ];
  const lo = Math.max(-Infinity, ...ends.filter((x) => x.e.side === "right").map((x) => x.s.x));
  const hi = Math.min(Infinity, ...ends.filter((x) => x.e.side === "left").map((x) => x.s.x));
  const via = (x: number) => [a.at, sa, { x, y: sa.y }, { x, y: sb.y }, sb, b.at];

  if (lo <= hi) {
    const into = ends.find((x) => x.e.side === "left");
    const from = ends.find((x) => x.e.side === "right");
    const near = into ? into.s.x - 12 - 24 * into.e.index : from!.s.x + 12;
    const span = [Number.isFinite(lo) ? lo : hi - 60, Number.isFinite(hi) ? hi : lo + 60] as const;
    const clamp = (x: number) => Math.min(Math.max(x, span[0]), span[1]);
    const xs = [near, (span[0] + span[1]) / 2, ...Array.from({ length: 13 }, (_, i) => span[0] + ((span[1] - span[0]) * i) / 12)];
    return best(xs.map(clamp).map(via), boxes);
  }

  const top = Math.min(a.at.y, b.at.y);
  const bottom = Math.max(a.at.y, b.at.y);
  const lanes = [0, 1, 2, 3, 4, 5]
    .flatMap((i) => [top - 40 - 16 * i, bottom + 40 + 16 * i])
    .filter((y) => y > bounds.y + 4 && y < bounds.y + bounds.h - 4);
  const around = (y: number) => [a.at, sa, { x: sa.x, y }, { x: sb.x, y }, sb, b.at];
  return best((lanes.length ? lanes : [top - 40]).map(around), boxes);
}

/** One pin faces left or right and the other up or down. The wire turns once, or three times if that avoids a part. */
function mixed(a: End, b: End, boxes: readonly Box[]): Point[] {
  const [sa, sb] = [stubOf(a), stubOf(b)];
  const elbow = [a.at, sa, { x: sb.x, y: sa.y }, sb, b.at];
  const dir = OUT[a.side].x;
  const zs = Array.from({ length: 8 }, (_, i) => sa.x + dir * 20 * i).map((x) => [a.at, sa, { x, y: sa.y }, { x, y: sb.y }, sb, b.at]);
  const arrivesOutside = (sa.y - sb.y) * OUT[b.side].y >= 0 && (sb.x - sa.x) * dir >= 0;
  return best(arrivesOutside ? [elbow, ...zs] : zs, boxes);
}

/** An orthogonal route from pin a to pin b that leaves and enters each pin straight and avoids parts where it can. */
export function route(a: End, b: End, boxes: readonly Box[], bounds: Box): Point[] {
  if (across(a.side) && across(b.side)) return across2(a, b, boxes, bounds);
  if (!across(a.side) && !across(b.side)) return across2(flipEnd(a), flipEnd(b), boxes.map(flipBox), flipBox(bounds)).map(flip);
  if (across(a.side)) return mixed(a, b, boxes);
  return mixed(b, a, boxes).reverse();
}

function tidy(points: readonly Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out.at(-1);
    if (last && Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) continue;
    const prev = out.at(-2);
    if (prev && last && ((prev.x === last.x && last.x === p.x) || (prev.y === last.y && last.y === p.y))) out.pop();
    out.push(p);
  }
  return out;
}

/** SVG path data for a route, with small rounded corners. */
export function pathData(points: readonly Point[], radius = 6): string {
  const pts = tidy(points);
  if (pts.length < 2) return "";
  let d = `M${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1]!, pts[i]!, pts[i + 1]!];
    const r = Math.min(radius, Math.hypot(c.x - p.x, c.y - p.y) / 2, Math.hypot(n.x - c.x, n.y - c.y) / 2);
    const toward = (q: Point) => {
      const len = Math.hypot(q.x - c.x, q.y - c.y) || 1;
      return { x: c.x + ((q.x - c.x) / len) * r, y: c.y + ((q.y - c.y) / len) * r };
    };
    const [s, e] = [toward(p), toward(n)];
    d += ` L${s.x} ${s.y} Q${c.x} ${c.y} ${e.x} ${e.y}`;
  }
  const last = pts.at(-1)!;
  return `${d} L${last.x} ${last.y}`;
}

/** The route of every wire in the circuit, in wire order. */
export function routeWires(circuit: Circuit): Point[][] {
  const boxes = circuit.parts.map(partBox);
  const end = (ref: PinRef): End | null => {
    const part = circuit.parts.find((p) => p.id === ref.part);
    const def = part && pinDef(part.kind, ref.pin);
    if (!part || !def) return null;
    const index = KINDS[part.kind].pins.filter((p) => p.side === def.side).indexOf(def);
    return { at: pinPoint(part, def), side: def.side, index };
  };
  return circuit.wires.map((w) => {
    const [a, b] = [end(w.a), end(w.b)];
    return a && b ? route(a, b, boxes, BOARD) : [];
  });
}
