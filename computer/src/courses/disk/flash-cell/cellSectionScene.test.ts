import { describe, expect, it } from "vitest";
import { Box3, Color, Mesh, MeshStandardMaterial, Vector3, type Object3D } from "three";
import { isShown, paletteFrom, type Clock } from "../../../components/sceneModel";
import { cell, type Action, type Level } from "./cell";
import { buildCellSection, type CellSectionLabel, type CellSectionState } from "./cellSectionScene";

const palette = paletteFrom(() => [128, 128, 128]);
const STEP: Clock = { t: 0, dt: 1 / 60, still: false };

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const shownIn = (group: Object3D) => group.children.filter((c) => isShown(c));
const worldOf = (o: Object3D) => o.getWorldPosition(new Vector3());

/** Plays the presses in order, each one settled, and returns the scene and the last state. */
function after(actions: readonly Action[], start: Level = "erased") {
  const scene = buildCellSection(palette);
  let state: CellSectionState = { level: start, event: null, seq: 0 };
  scene.update(state, { t: 0, dt: 0, still: false });
  for (const a of actions) {
    const { next, event } = cell(state.level, a);
    state = { level: next, event, seq: state.seq + 1 };
    scene.update(state, { t: 0, dt: 0, still: false });
  }
  return { ...scene, state };
}

/** Runs the scene for `seconds` at 60 frames a second. */
function run(scene: ReturnType<typeof after>, state: CellSectionState, seconds: number, from = 0) {
  for (let t = from; t < from + seconds; t += STEP.dt) scene.update(state, { ...STEP, t });
}

const insideFloatingGate = (root: Object3D, o: Object3D) => {
  const box = new Box3().setFromObject(part(root, "floatingGate"));
  const p = worldOf(o);
  return p.x > box.min.x && p.x < box.max.x && p.y > box.min.y && p.y < box.max.y;
};

describe("the flash cell cross-section", () => {
  it("starts erased, with no electrons in the floating gate", () => {
    const { root } = after([]);
    expect(shownIn(part(root, "trapped"))).toHaveLength(0);
  });

  it("programming pulls six electrons up from the channel into the floating gate", () => {
    const scene = after([]);
    const state: CellSectionState = { level: "programmed", event: { kind: "tunnel-in" }, seq: 1 };
    run(scene, state, 0.3);
    const trapped = part(scene.root, "trapped");
    const early = shownIn(trapped);
    expect(early.length).toBeGreaterThan(0);
    for (const e of early) expect(insideFloatingGate(scene.root, e)).toBe(false);
    run(scene, state, 3, 0.3);
    expect(shownIn(trapped)).toHaveLength(6);
    for (const e of shownIn(trapped)) expect(insideFloatingGate(scene.root, e)).toBe(true);
  });

  it("erasing sends the electrons down and out, and the gate is empty after", () => {
    const scene = after(["program"]);
    const state: CellSectionState = { level: "erased", event: { kind: "tunnel-out" }, seq: 2 };
    run(scene, state, 0.9);
    const trapped = part(scene.root, "trapped");
    expect(shownIn(trapped).some((e) => !insideFloatingGate(scene.root, e) && worldOf(e).y < 0)).toBe(true);
    run(scene, state, 3, 0.9);
    expect(shownIn(trapped)).toHaveLength(0);
  });

  it("keeps the electrons through a power-off and draws the cell darker meanwhile", () => {
    const on = after(["program"]);
    const off = after(["program", "unplug"]);
    expect(shownIn(part(off.root, "trapped"))).toHaveLength(6);
    const brightness = (root: Object3D) => ((part(root, "source") as Mesh).material as MeshStandardMaterial).color.getHSL({ h: 0, s: 0, l: 0 }).l;
    expect(brightness(off.root)).toBeLessThan(brightness(on.root) * 0.8);
  });

  it("an erased cell conducts at the read voltage: a channel forms and electrons run from source to drain", () => {
    const scene = after(["read"]);
    const current = part(scene.root, "current");
    expect(isShown(part(scene.root, "channel"))).toBe(true);
    expect(isShown(current)).toBe(true);
    const before = current.children.map(worldOf);
    scene.update(scene.state, STEP);
    const after_ = current.children.map(worldOf);
    const moved = before.flatMap((p, i) => (after_[i]!.x > p.x ? [i] : []));
    expect(moved.length).toBeGreaterThanOrEqual(current.children.length - 1);
  });

  it("a programmed cell stays off at the read voltage: no channel and no current", () => {
    const { root } = after(["program", "read"]);
    expect(isShown(part(root, "channel"))).toBe(false);
    expect(isShown(part(root, "current"))).toBe(false);
  });

  it("lights the control gate while programming and leaves it dark while erasing", () => {
    const gate = (root: Object3D) => ((part(root, "controlGate") as Mesh).material as MeshStandardMaterial).color;
    const accent = palette.accent;
    const distance = (c: Color) => Math.hypot(c.r - accent.r, c.g - accent.g, c.b - accent.b);
    expect(distance(gate(after(["program"]).root))).toBeLessThan(distance(gate(after(["program", "erase"]).root)));
  });

  it("labels each part next to that part", () => {
    const { root, anchors } = after(["read"]);
    const labelled: Partial<Record<CellSectionLabel, string>> = {
      source: "source",
      drain: "drain",
      body: "body",
      controlGate: "controlGate",
      insulator: "insulator",
      tunnelOxide: "tunnelOxide",
      floatingGate: "floatingGate",
      gateBias: "gateLead",
      bodyBias: "bodyLead",
    };
    for (const [label, name] of Object.entries(labelled)) {
      const box = new Box3().setFromObject(part(root, name));
      expect(box.distanceToPoint(worldOf(anchors[label as CellSectionLabel].at)), label).toBeLessThan(0.4);
    }
  });

  it("holds still under reduced motion and asks for no more frames", () => {
    const scene = after(["read"]);
    const still = { t: 0, dt: 1 / 60, still: true };
    expect(scene.update(scene.state, still)).toBe(false);
    const before = part(scene.root, "current").children.map(worldOf);
    expect(scene.update(scene.state, { ...still, t: 5 })).toBe(false);
    expect(part(scene.root, "current").children.map(worldOf)).toEqual(before);
  });

  it("asks for no frames once a press has finished, unless current flows", () => {
    const scene = after(["program"]);
    expect(scene.update(scene.state, STEP)).toBe(false);
    const reading = after(["read"]);
    expect(reading.update(reading.state, STEP)).toBe(true);
  });
});
