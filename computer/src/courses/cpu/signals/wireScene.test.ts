import { describe, expect, it } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { CELLS, PULSE_TICKS, START, step, type Wire } from "./signalWire";
import { buildWire } from "./wireScene";

const palette = paletteFrom(() => [128, 128, 128]);

function drawn(wire: Wire) {
  const scene = buildWire(palette);
  scene.update({ wire }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const after = (w: Wire, ticks: number) => Array.from({ length: ticks }).reduce<Wire>((a) => step(a), w);
const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const center = (o: Object3D) => new Box3().setFromObject(o).getCenter(new Vector3());
const lit = (root: Object3D) => part(root, "glows").children.map((c) => isShown(c));
/** The flat pieces of the voltage line, one per cell, in order from the sender. */
const levels = (root: Object3D) => part(root, "voltage").children.slice(0, CELLS);

describe("the wire on a circuit board", () => {
  it("shows a quiet wire with both LEDs dark at the start", () => {
    const { root } = drawn(START);
    expect(lit(root).some(Boolean)).toBe(false);
    expect(isShown(part(root, "senderGlow"))).toBe(false);
    expect(isShown(part(root, "receiverGlow"))).toBe(false);
  });

  it("lights the cells the signal has reached, and raises the voltage line over exactly those cells", () => {
    const w = after({ ...START, level: true }, 10);
    const { root } = drawn(w);
    expect(lit(root)).toEqual(w.cells);
    const heights = levels(root).map((o) => center(o).y);
    const high = Math.max(...heights);
    const low = Math.min(...heights);
    expect(high).toBeGreaterThan(low);
    expect(heights.map((y) => y === high)).toEqual(w.cells);
    expect(isShown(part(root, "senderGlow"))).toBe(true);
    expect(isShown(part(root, "receiverGlow"))).toBe(false);
  });

  it("draws the voltage line straight above the wire, cell for cell", () => {
    const { root } = drawn(START);
    const glows = part(root, "glows").children;
    levels(root).forEach((o, i) => {
      const above = center(o);
      const below = center(glows[i]!);
      expect(above.x).toBeCloseTo(below.x, 6);
      expect(above.z).toBeCloseTo(below.z, 6);
      expect(above.y).toBeGreaterThan(below.y);
    });
  });

  it("lights the receiver's LED once the signal has crossed", () => {
    const { root } = drawn(after({ ...START, level: true }, CELLS));
    expect(lit(root).every(Boolean)).toBe(true);
    expect(isShown(part(root, "receiverGlow"))).toBe(true);
  });

  it("shows a pulse as one short block of lit cells, with the sender dark again", () => {
    const { root } = drawn(after({ ...START, pulse: PULSE_TICKS }, PULSE_TICKS + 8));
    expect(lit(root).filter(Boolean)).toHaveLength(PULSE_TICKS);
    expect(isShown(part(root, "senderGlow"))).toBe(false);
    expect(isShown(part(root, "receiverGlow"))).toBe(false);
  });

  it("never asks for another frame on its own", () => {
    const scene = drawn(START);
    expect(scene.update({ wire: START }, { t: 1, dt: 1 / 60, still: false })).toBe(false);
  });
});
