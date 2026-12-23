import { describe, expect, it } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { FLYING_HEIGHT_NM, OBJECTS, SCALE_STEPS, scaleBarNm, viewNmFor } from "./disk";
import { buildScale } from "./scaleScene";

const palette = paletteFrom(() => [128, 128, 128]);
const box = (root: Object3D, name: string) => new Box3().setFromObject(root.getObjectByName(name)!);

function at(viewNm: number) {
  const scene = buildScale(palette);
  scene.update({ viewNm }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

/** The camera frames the scene as it is built, before any zoom: a window onto the platter with the head's corner in it. */
const built = buildScale(palette).root;
built.updateWorldMatrix(true, true);
const VIEW = { left: box(built, "platter").min.x, right: box(built, "platter").max.x, top: box(built, "head").max.y };
const first = at(viewNmFor(SCALE_STEPS[0].nm)).root;
const VIEW_WIDTH = VIEW.right - VIEW.left;
const PIXELS = 640;
const steps = SCALE_STEPS.map((s) => ({ ...s, scene: at(viewNmFor(s.nm)) }));
const gapPx = (root: Object3D) => ((box(root, "head").min.y - box(root, "platter").max.y) / VIEW_WIDTH) * PIXELS;

describe("the flying height to scale, in 3D", () => {
  it("keeps the gap under the head invisible next to a hair or a blood cell, a sliver next to smoke, and clear at the last step", () => {
    const gap = Object.fromEntries(steps.map((s) => [s.id, gapPx(s.scene.root)]));
    expect(gap.hair).toBeLessThan(0.1);
    expect(gap.bloodCell).toBeLessThan(0.5);
    expect(gap.smoke).toBeLessThan(2);
    expect(gap.gap).toBeGreaterThan(50);
    expect(gap.gap! / PIXELS).toBeCloseTo(FLYING_HEIGHT_NM / viewNmFor(FLYING_HEIGHT_NM), 3);
  });

  it("shows each object whole, in front of the head, at its own zoom step", () => {
    for (const s of steps.slice(0, -1)) {
      const b = box(s.scene.root, s.id);
      expect(b.min.x, s.id).toBeGreaterThan(VIEW.left);
      expect(b.max.x, s.id).toBeLessThan(0);
      expect(b.max.y, s.id).toBeLessThan(VIEW.top);
      expect(isShown(s.scene.anchors[s.id as "hair"].at), `${s.id} label`).toBe(true);
    }
  });

  it("labels only the objects big enough to see", () => {
    const { anchors } = steps[0]!.scene;
    expect(isShown(anchors.hair.at)).toBe(true);
    expect(isShown(anchors.bloodCell.at)).toBe(false);
    expect(isShown(anchors.smoke.at)).toBe(false);
  });

  it("draws every object at its real size relative to the others", () => {
    const width = (name: string) => box(first, name).getSize(new Vector3()).x;
    const nm = Object.fromEntries(OBJECTS.map((o) => [o.id, o.nm]));
    expect(width("hair") / width("bloodCell")).toBeCloseTo(nm.hair! / nm.bloodCell!, 6);
    /** The smoke particle is a faceted ball, so its width comes out a little under its diameter. */
    expect(width("hair") / width("smoke") / (nm.hair! / nm.smoke!)).toBeGreaterThan(0.97);
    expect(width("hair") / width("smoke") / (nm.hair! / nm.smoke!)).toBeLessThan(1.06);
  });

  it("never grows anything toward the camera, however far it zooms", () => {
    for (const s of steps) expect(new Box3().setFromObject(s.scene.root).max.z, s.id).toBeLessThan(0.05);
  });

  it("draws a scale bar as long as the length it names", () => {
    for (const s of steps) {
      const viewNm = viewNmFor(s.nm);
      const length = box(s.scene.root, "bar").getSize(new Vector3()).x;
      expect(length / VIEW_WIDTH, s.id).toBeCloseTo(scaleBarNm(viewNm) / viewNm, 6);
    }
  });

  it("brackets the gap only once it is big enough to see", () => {
    expect(steps.map((s) => isShown(s.scene.root.getObjectByName("bracket")!))).toEqual([false, false, false, true]);
  });
});
