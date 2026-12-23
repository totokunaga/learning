import { GATES, type GateKind } from "../gates/logic";

export type Bit = 0 | 1;
export type Point = { x: number; y: number };
export type Box = Point & { w: number; h: number };
export type Side = "left" | "right" | "top" | "bottom";

export type PartKind =
  | "power"
  | "ground"
  | "input"
  | "output"
  | "pmos"
  | "nmos"
  | GateKind
  | "LATCH"
  | "DLATCH"
  | "FLIPFLOP";

export type Part = { id: string; kind: PartKind; x: number; y: number };
export type PinRef = { part: string; pin: string };
export type Wire = { a: PinRef; b: PinRef };
export type Circuit = { parts: readonly Part[]; wires: readonly Wire[] };

export type PinDef = { name: string; dir: "in" | "out" | "io"; side: Side; x: number; y: number };

/**
 * How a kind of part acts on the wires at its pins. A logic part keeps `cells` values between evaluations. Its outputs
 * are its first cells, and `next` computes every cell from the input pins and the old cells.
 */
export type Behavior =
  | { type: "rail"; value: Bit }
  | { type: "input" }
  | { type: "output" }
  | { type: "fet"; onAt: Bit }
  | { type: "logic"; cells: number; next: (ins: readonly boolean[], cells: readonly boolean[]) => readonly boolean[] };

export type KindDef = { w: number; h: number; fixed: boolean; pins: readonly PinDef[]; behavior: Behavior };

export const BOARD: Box = { x: 0, y: 0, w: 560, h: 440 };

const { AND, OR, NOT } = GATES;
const not = (a: boolean) => NOT.fn(a, false);
/** The latch from the memory lesson: Q = (S OR Q) AND NOT R. */
const latch = (s: boolean, r: boolean, q: boolean) => AND.fn(OR.fn(s, q), not(r));
/** The D latch from the memory lesson: S = D AND E and R = (NOT D) AND E drive a latch. */
const dLatch = (d: boolean, e: boolean, q: boolean) => latch(AND.fn(d, e), AND.fn(not(d), e), q);

const pin = (name: string, dir: PinDef["dir"], side: Side, x: number, y: number): PinDef => ({ name, dir, side, x, y });

const terminal = (behavior: Behavior, side: Side, w: number, h: number): KindDef => {
  const at = { left: [0, h / 2], right: [w, h / 2], top: [w / 2, 0], bottom: [w / 2, h] }[side];
  const dir = behavior.type === "output" ? "in" : "out";
  return { w, h, fixed: true, pins: [pin("pin", dir, side, at[0]!, at[1]!)], behavior };
};

const fet = (onAt: Bit, top: "s" | "d", bottom: "s" | "d"): KindDef => ({
  w: 90,
  h: 80,
  fixed: false,
  pins: [pin("g", "in", "left", 0, 40), pin(top, "io", "top", 35, 0), pin(bottom, "io", "bottom", 35, 80)],
  behavior: { type: "fet", onAt },
});

const gate2 = (kind: GateKind): KindDef => ({
  w: 90,
  h: 90,
  fixed: false,
  pins: [pin("a", "in", "left", 0, 25), pin("b", "in", "left", 0, 65), pin("out", "out", "right", 90, 45)],
  behavior: { type: "logic", cells: 1, next: (ins) => [GATES[kind].fn(ins[0]!, ins[1]!)] },
});

const block = (names: readonly [string, string, string], cells: number, next: Extract<Behavior, { type: "logic" }>["next"]): KindDef => ({
  w: 100,
  h: 90,
  fixed: false,
  pins: [pin(names[0], "in", "left", 0, 25), pin(names[1], "in", "left", 0, 65), pin(names[2], "out", "right", 100, 45)],
  behavior: { type: "logic", cells, next },
});

export const KINDS: Record<PartKind, KindDef> = {
  power: terminal({ type: "rail", value: 1 }, "bottom", 100, 36),
  ground: terminal({ type: "rail", value: 0 }, "top", 100, 36),
  input: terminal({ type: "input" }, "right", 60, 40),
  output: terminal({ type: "output" }, "left", 60, 40),
  pmos: fet(0, "s", "d"),
  nmos: fet(1, "d", "s"),
  NOT: {
    w: 80,
    h: 60,
    fixed: false,
    pins: [pin("a", "in", "left", 0, 30), pin("out", "out", "right", 80, 30)],
    behavior: { type: "logic", cells: 1, next: (ins) => [not(ins[0]!)] },
  },
  AND: gate2("AND"),
  OR: gate2("OR"),
  NAND: gate2("NAND"),
  XOR: gate2("XOR"),
  LATCH: block(["S", "R", "Q"], 1, ([s, r], [q]) => [latch(s!, r!, q!)]),
  DLATCH: block(["D", "E", "Q"], 1, ([d, e], [q]) => [dLatch(d!, e!, q!)]),
  /** Two D latches in a row, with NOT CLK on the first latch's E and CLK on the second's. Cells: Q, then the first latch's Q. */
  FLIPFLOP: block(["D", "CLK", "Q"], 2, ([d, clk], [q, first]) => {
    const held = dLatch(d!, not(clk!), first!);
    return [dLatch(held, clk!, q!), held];
  }),
};

export const pinKey = (ref: PinRef) => `${ref.part}.${ref.pin}`;
export const sameRef = (a: PinRef, b: PinRef) => a.part === b.part && a.pin === b.pin;
export const sameWire = (v: Wire, w: Wire) =>
  (sameRef(v.a, w.a) && sameRef(v.b, w.b)) || (sameRef(v.a, w.b) && sameRef(v.b, w.a));

export function pinDef(kind: PartKind, name: string): PinDef | undefined {
  return KINDS[kind].pins.find((p) => p.name === name);
}

export function pinPoint(part: Part, def: PinDef): Point {
  return { x: part.x + def.x, y: part.y + def.y };
}

export function partBox(part: Part): Box {
  const { w, h } = KINDS[part.kind];
  return { x: part.x, y: part.y, w, h };
}

/** Every pin on the board with its position. */
export function pins(circuit: Circuit): { ref: PinRef; at: Point; def: PinDef; part: Part }[] {
  return circuit.parts.flatMap((part) =>
    KINDS[part.kind].pins.map((def) => ({ ref: { part: part.id, pin: def.name }, at: pinPoint(part, def), def, part })),
  );
}

export function nearestPin(circuit: Circuit, at: Point, radius: number): PinRef | null {
  let best: PinRef | null = null;
  let bestD = radius;
  for (const p of pins(circuit)) {
    const d = Math.hypot(p.at.x - at.x, p.at.y - at.y);
    if (d <= bestD) [best, bestD] = [p.ref, d];
  }
  return best;
}

export function partAt(circuit: Circuit, at: Point): Part | null {
  for (let i = circuit.parts.length - 1; i >= 0; i--) {
    const part = circuit.parts[i]!;
    const b = partBox(part);
    if (at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h) return part;
  }
  return null;
}

const GRID = 5;

/** Snaps a part's top-left corner to the grid and keeps the whole part on the board. */
export function clampPart(kind: PartKind, at: Point): Point {
  const { w, h } = KINDS[kind];
  const snap = (v: number, max: number) => Math.min(Math.max(0, Math.round(v / GRID) * GRID), max);
  return { x: snap(at.x, BOARD.w - w), y: snap(at.y, BOARD.h - h) };
}

const overlaps = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/** The first spot, scanning from the top middle of the board, where a new part touches nothing. */
export function freeSpot(circuit: Circuit, kind: PartKind): Point {
  const { w, h } = KINDS[kind];
  const boxes = circuit.parts.map(partBox);
  for (let y = 10; y + h <= BOARD.h; y += 20)
    for (let x = 110; x + w <= BOARD.w - 90; x += 20) {
      const box = { x, y, w, h };
      if (!boxes.some((b) => overlaps(box, b, 12))) return { x, y };
    }
  return clampPart(kind, { x: (BOARD.w - w) / 2, y: (BOARD.h - h) / 2 });
}

export function nextPartId(circuit: Circuit): string {
  const used = circuit.parts.map((p) => Number(/^p(\d+)$/.exec(p.id)?.[1] ?? 0));
  return `p${Math.max(0, ...used) + 1}`;
}

/** Changes only when parts or wires are added or removed, not when parts move. */
export function topology(circuit: Circuit): string {
  const parts = circuit.parts.map((p) => `${p.id}:${p.kind}`).join(",");
  const wires = circuit.wires.map((w) => `${pinKey(w.a)}-${pinKey(w.b)}`).join(",");
  return `${parts}|${wires}`;
}
