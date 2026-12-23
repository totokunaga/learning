import { describe, expect, it } from "vitest";
import {
  NOTCH,
  PARTS,
  PART_IDS,
  STICK_MM,
  ZOOM_LEVELS,
  ZOOM_VIEW,
  contains,
  fingerXs,
  formatNm,
  isFaded,
  partBounds,
  placed,
  type Box3,
  type Vec3,
} from "./stick";

const AXES = ["x", "y", "z"] as const satisfies readonly (keyof Vec3)[];
const EPS = 1e-9;
const end = (b: Box3, a: keyof Vec3) => b.min[a] + b.size[a];
const overlaps = (a: Box3, b: Box3) => AXES.every((k) => a.min[k] < end(b, k) - EPS && b.min[k] < end(a, k) - EPS);
const inside = (outer: Box3, inner: Box3, axes: readonly (keyof Vec3)[] = AXES) =>
  axes.every((k) => inner.min[k] >= outer.min[k] - EPS && end(inner, k) <= end(outer, k) + EPS);

const board = partBounds("board", false);
const FRONT = 0;
const BACK = -STICK_MM.t;

describe("taking the stick apart", () => {
  it("builds the board at the size of a real stick, 133.35 mm by 31.25 mm, from layers with no gaps", () => {
    expect(board.size.x).toBeCloseTo(133.35, 6);
    expect(board.size.y).toBeCloseTo(31.25, 6);
    expect(end(board, "z")).toBeCloseTo(FRONT, 6);
    expect(board.min.z).toBeCloseTo(BACK, 6);
    PARTS.board.slice(1).forEach((layer, i) => expect(end(layer.box, "z")).toBeCloseTo(PARTS.board[i]!.box.min.z, 9));
  });

  it("puts every part inside the board's outline when assembled", () => {
    for (const id of PART_IDS) expect(inside(board, partBounds(id, false), ["x", "y"]), id).toBe(true);
  });

  it("sets chips and the SPD on the front face and the contacts on both faces, touching without sinking in", () => {
    for (const { box } of [...PARTS.chips, ...PARTS.spd]) expect(box.min.z).toBeCloseTo(FRONT, 9);
    const [front, back] = PARTS.contacts;
    expect(front!.box.min.z).toBeCloseTo(FRONT, 9);
    expect(end(back!.box, "z")).toBeCloseTo(BACK, 9);
    for (const id of ["chips", "contacts", "spd"] as const)
      for (const { box } of PARTS[id]) for (const layer of PARTS.board) expect(overlaps(box, layer.box), id).toBe(false);
  });

  it("has eight DRAM chips, all on the front, that do not touch each other", () => {
    const chips = PARTS.chips.map((p) => p.box);
    expect(chips).toHaveLength(8);
    for (const chip of chips) expect(chip.min.z).toBeGreaterThanOrEqual(FRONT - EPS);
    chips.forEach((a, i) => chips.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
  });

  it("cuts the notch up from the bottom edge, inside the gold edge", () => {
    expect(NOTCH.min.y).toBe(0);
    expect(inside(partBounds("contacts", false), NOTCH, ["x", "y"])).toBe(true);
  });

  it("has 144 gold fingers on each side, none of them in the notch", () => {
    for (const { box } of PARTS.contacts) {
      const xs = fingerXs(box);
      expect(xs).toHaveLength(144);
      for (const x of xs) {
        const finger: Box3 = { min: { ...box.min, x }, size: { ...box.size, x: 0.6 } };
        expect(inside(box, finger)).toBe(true);
        expect(overlaps(finger, NOTCH)).toBe(false);
      }
    }
  });

  it("moves the parts apart so none of them land on another", () => {
    const apart = PART_IDS.map((id) => [id, partBounds(id, true)] as const);
    apart.forEach(([a, boxA], i) =>
      apart.slice(i + 1).forEach(([b, boxB]) => expect(overlaps(boxA, boxB), `${a} and ${b}`).toBe(false)),
    );
  });

  it("fans the board layers out behind each other in order, and lifts the SPD farther toward the viewer than the chips", () => {
    const layers = PARTS.board.map((p) => placed(p, true));
    layers.slice(1).forEach((layer, i) => expect(end(layer, "z")).toBeLessThan(layers[i]!.min.z));
    expect(partBounds("chips", true).min.z).toBeGreaterThan(end(board, "z"));
    expect(partBounds("spd", true).min.z).toBeGreaterThan(end(partBounds("chips", true), "z"));
  });
});

describe("picking a part", () => {
  it("fades every other part while one is picked, and nothing when none is", () => {
    for (const picked of PART_IDS) expect(PART_IDS.filter((id) => isFaded(id, picked))).toEqual(PART_IDS.filter((id) => id !== picked));
    expect(PART_IDS.filter((id) => isFaded(id, null))).toEqual([]);
  });
});

describe("zooming in", () => {
  it("goes from the stick down to one cell", () => {
    expect(ZOOM_LEVELS.map((l) => l.id)).toEqual(["stick", "chip", "die", "array", "cell"]);
  });

  it("never gets bigger on the way down", () => {
    ZOOM_LEVELS.slice(1).forEach((level, i) => expect(level.size.nm).toBeLessThanOrEqual(ZOOM_LEVELS[i]!.size.nm));
  });

  it("marks a spot to zoom into on every level but the last, inside the picture", () => {
    const view = { x: 0, y: 0, w: ZOOM_VIEW.w, h: ZOOM_VIEW.h };
    ZOOM_LEVELS.slice(0, -1).forEach((level) => expect(level.focus && contains(view, level.focus), level.id).toBe(true));
    expect(ZOOM_LEVELS.at(-1)!.focus).toBeNull();
  });

  it("writes each size the way a ruler would", () => {
    expect(ZOOM_LEVELS.map((l) => formatNm(l.size.nm))).toEqual(["133 mm", "1 cm", "1 cm", "1 µm", "100 nm"]);
    expect(formatNm(5_000_000)).toBe("5 mm");
  });
});
