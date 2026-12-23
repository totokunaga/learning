import { describe, expect, it } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { FRAME, buildScale } from "./scaleScene";
import { THINGS, viewNm, type ThingId } from "./sizes";

const palette = paletteFrom(() => [128, 128, 128]);

function at(z: number) {
  const scene = buildScale(palette);
  scene.update({ z }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, id: ThingId) => root.getObjectByName(id)!;
const extent = (o: Object3D) => new Box3().setFromObject(o, true).getSize(new Vector3());
/** The hair lies along x, so its thickness is its height. Every other thing's size is its width. */
const sizeOf = (root: Object3D, id: ThingId) => (id === "hair" ? extent(part(root, id)).y : extent(part(root, id)).x);

describe("the zoom into a hair", () => {
  it("starts with the hair spanning most of the frame, and the atom too small to show", () => {
    const { root } = at(0);
    expect(isShown(part(root, "hair"))).toBe(true);
    expect(extent(part(root, "hair")).x / FRAME.w).toBeGreaterThan(0.9);
    expect(isShown(part(root, "atom"))).toBe(false);
  });

  it("ends with the atom in view, and the hair far too big to show", () => {
    const { root } = at(1);
    expect(isShown(part(root, "atom"))).toBe(true);
    expect(isShown(part(root, "hair"))).toBe(false);
  });

  it.each([0, 0.2, 0.4, 0.6, 0.8, 1])("draws each shown thing at its real size against the view at zoom %s", (z) => {
    const { root } = at(z);
    const shown = THINGS.filter((t) => isShown(part(root, t.id)));
    expect(shown.length).toBeGreaterThan(0);
    for (const t of shown) expect(sizeOf(root, t.id) / FRAME.w, t.id).toBeCloseTo(t.sizeNm / viewNm(z), 3);
  });

  it("puts the thing the view is sized for at the frame's depth, in the middle", () => {
    const { root } = at(0.5);
    const view = viewNm(0.5);
    const nearest = THINGS.reduce((a, b) => (Math.abs(Math.log(b.sizeNm / 0.32 / view)) < Math.abs(Math.log(a.sizeNm / 0.32 / view)) ? b : a));
    const center = new Box3().setFromObject(part(root, nearest.id), true).getCenter(new Vector3());
    expect(Math.abs(center.x)).toBeLessThan(0.05 * FRAME.w);
    expect(Math.abs(center.y)).toBeLessThan(0.05 * FRAME.w);
    expect(Math.abs(center.z)).toBeLessThan(0.5 * sizeOf(root, nearest.id) + 0.25 * FRAME.w);
  });

  it("sizes the scale bar to the length it names", () => {
    const { root, anchors } = at(0);
    expect(isShown(anchors.bar.at)).toBe(true);
    /** 50 µm in a 250 µm view is a fifth of the frame. */
    expect(extent(root.getObjectByName("bar")!).x / FRAME.w).toBeCloseTo(50_000 / viewNm(0), 2);
  });

  it("holds still: one pose per zoom, and it never asks for another frame", () => {
    const scene = at(0.3);
    expect(scene.update({ z: 0.3 }, { t: 1, dt: 1 / 60, still: false })).toBe(false);
  });
});
