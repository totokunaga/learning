import { describe, expect, it } from "vitest";
import { BOARD, partBox, pinKey, pins, type Box, type Point } from "./circuit";
import { LEVELS, solved } from "./levels";
import { pathData, route, routeWires } from "./route";
import { compile } from "./simulate";

type Segment = [Point, Point];
const segments = (pts: readonly Point[]): Segment[] => pts.slice(1).map((p, i) => [pts[i]!, p]);

/** Length two axis-aligned segments share when they lie on the same line. */
function overlap([p, q]: Segment, [r, s]: Segment): number {
  if (p.x === q.x && r.x === s.x && Math.abs(p.x - r.x) < 1)
    return Math.min(Math.max(p.y, q.y), Math.max(r.y, s.y)) - Math.max(Math.min(p.y, q.y), Math.min(r.y, s.y));
  if (p.y === q.y && r.y === s.y && Math.abs(p.y - r.y) < 1)
    return Math.min(Math.max(p.x, q.x), Math.max(r.x, s.x)) - Math.max(Math.min(p.x, q.x), Math.min(r.x, s.x));
  return 0;
}

const near = (at: Point, [p, q]: Segment) =>
  at.x >= Math.min(p.x, q.x) - 3 && at.x <= Math.max(p.x, q.x) + 3 && at.y >= Math.min(p.y, q.y) - 3 && at.y <= Math.max(p.y, q.y) + 3;

const inside = (p: Point, b: Box) => p.x > b.x + 1 && p.x < b.x + b.w - 1 && p.y > b.y + 1 && p.y < b.y + b.h - 1;

describe("wire routes", () => {
  it("start at one pin, end at the other, and use only straight runs", () => {
    const pts = route({ at: { x: 75, y: 130 }, side: "right", index: 0 }, { at: { x: 240, y: 270 }, side: "left", index: 0 }, [], BOARD);
    expect(pts[0]).toEqual({ x: 75, y: 130 });
    expect(pts.at(-1)).toEqual({ x: 240, y: 270 });
    for (const [p, q] of segments(pts)) expect(p.x === q.x || p.y === q.y).toBe(true);
    expect(pathData(pts)).toMatch(/^M75 130 .* L240 270$/);
  });

  it("go around the back when the input is left of the output, as in a latch's loop", () => {
    const box = { x: 330, y: 160, w: 90, h: 90 };
    const pts = route({ at: { x: 420, y: 205 }, side: "right", index: 0 }, { at: { x: 170, y: 85 }, side: "left", index: 0 }, [box], BOARD);
    for (const s of segments(pts).slice(1, -1)) expect(s.every((p) => !inside(p, box))).toBe(true);
    expect(Math.min(...pts.map((p) => p.y))).toBeLessThan(85);
  });
});

describe.each(LEVELS.map((l) => [l.id, l] as const))("%s reference layout", (_, level) => {
  const circuit = solved(level);
  const routes = routeWires(circuit);
  const c = compile(circuit);
  const netOfWire = circuit.wires.map((w) => c.netOf.get(pinKey(w.a)));

  it("fits on the board without parts overlapping", () => {
    const boxes = circuit.parts.map(partBox);
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(BOARD.w);
      expect(b.y + b.h).toBeLessThanOrEqual(BOARD.h);
    }
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true)),
    );
  });

  it("has no wire running through a part", () => {
    const boxes = circuit.parts.map(partBox);
    routes.forEach((pts, w) => {
      for (const [p, q] of segments(pts).slice(1, -1))
        for (const b of boxes) {
          const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
          expect(inside(p, b) || inside(q, b) || inside(mid, b), `wire ${w} through ${JSON.stringify(b)}`).toBe(false);
        }
    });
  });

  it("has no two wires of different nets running along the same line", () => {
    routes.forEach((a, i) =>
      routes.forEach((b, j) => {
        if (j <= i || netOfWire[i] === netOfWire[j]) return;
        for (const s of segments(a)) for (const t of segments(b)) expect(overlap(s, t), `wires ${i} and ${j}`).toBeLessThanOrEqual(0);
      }),
    );
  });

  it("has no wire passing over a pin it is not wired to", () => {
    for (const pin of pins(circuit)) {
      const net = c.netOf.get(pinKey(pin.ref));
      routes.forEach((pts, w) => {
        if (netOfWire[w] === net) return;
        for (const s of segments(pts)) expect(near(pin.at, s), `wire ${w} over ${pinKey(pin.ref)}`).toBe(false);
      });
    }
  });
});
