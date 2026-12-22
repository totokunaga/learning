import { describe, expect, it } from "vitest";
import { BOARD, NOTCH, PARTS, PART_IDS, STICK_VIEW, ZOOM_LEVELS, ZOOM_VIEW, contains, formatNm, overlaps, partBounds } from "./stick";

const VIEW = { x: 0, y: 0, w: STICK_VIEW.w, h: STICK_VIEW.h };

describe("taking the stick apart", () => {
  it("draws the board with the shape of a real stick, 133.35 mm by 31.25 mm", () => {
    expect(BOARD.w / BOARD.h).toBeCloseTo(133.35 / 31.25, 1);
  });

  it("puts every chip and contact on the board when assembled", () => {
    for (const id of PART_IDS) expect(contains(BOARD, partBounds(id, false)), id).toBe(true);
  });

  it("has eight DRAM chips that do not touch each other", () => {
    const chips = PARTS.chips.map((p) => p.box);
    expect(chips).toHaveLength(8);
    chips.forEach((a, i) => chips.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
  });

  it("keeps the notch inside the gold edge", () => {
    expect(contains(partBounds("contacts", false), NOTCH)).toBe(true);
  });

  it("moves the parts apart so none of them land on another, and all stay on screen", () => {
    const apart = PART_IDS.map((id) => [id, partBounds(id, true)] as const);
    for (const [id, box] of apart) expect(contains(VIEW, box), id).toBe(true);
    apart.forEach(([a, boxA], i) =>
      apart.slice(i + 1).forEach(([b, boxB]) => expect(overlaps(boxA, boxB), `${a} and ${b}`).toBe(false)),
    );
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
