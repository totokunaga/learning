import { describe, expect, it } from "vitest";
import { Box3, InstancedMesh, Matrix4, Vector3, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { buildLayers, HOLES, INSET_FROM_LAYERS, STACK } from "./layersScene";

const palette = paletteFrom(() => [128, 128, 128]);
const MILESTONES = [1, 24, 64, 286, 321];

function at(layers: number) {
  const scene = buildLayers(palette);
  scene.update({ layers }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;

/** The bottom and top of every plate drawn, in world units. */
function plateSpans(root: Object3D): [number, number][] {
  const plates = part(root, "plates") as InstancedMesh;
  const m = new Matrix4();
  return Array.from({ length: plates.count }, (_, i) => {
    plates.getMatrixAt(i, m);
    const box = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5)).applyMatrix4(m);
    return [box.min.y, box.max.y];
  });
}

describe("the 3D NAND stack", () => {
  it.each(MILESTONES)("draws %s plates, one per layer, each above the last without touching it", (layers) => {
    const spans = plateSpans(at(layers).root);
    expect(spans).toHaveLength(layers);
    expect(spans[0]![0]).toBeGreaterThanOrEqual(0);
    spans.slice(1).forEach(([bottom], i) => expect(bottom).toBeGreaterThan(spans[i]![1]));
  });

  it("draws the plates as one instanced mesh, so 321 of them stay cheap", () => {
    expect(part(at(321).root, "plates")).toBeInstanceOf(InstancedMesh);
  });

  it.each(MILESTONES)("runs every channel hole from the wafer up through all %s plates", (layers) => {
    const { root } = at(layers);
    const spans = plateSpans(root);
    const top = spans.at(-1)![1];
    const holes = part(root, "holes").children;
    expect(holes).toHaveLength(HOLES.cols * HOLES.rows);
    for (const hole of holes) {
      const box = new Box3().setFromObject(hole);
      expect(box.min.y).toBeLessThanOrEqual(spans[0]![0] + 1e-6);
      expect(box.max.y).toBeGreaterThan(top);
    }
  });

  it("keeps a planar chip to one thin layer and every 3D stack to the same height", () => {
    const tops = MILESTONES.map((n) => plateSpans(at(n).root).at(-1)![1]);
    expect(tops[0]).toBeLessThan(STACK.planar);
    for (const top of tops.slice(1)) expect(top).toBeCloseTo(tops[1]!, 1);
  });

  it("shows the magnified corner for every 3D stack, and none for a planar chip", () => {
    for (const n of MILESTONES) {
      const { root, anchors } = at(n);
      expect(isShown(part(root, "magnifier")), `${n} layers`).toBe(n >= INSET_FROM_LAYERS);
      expect(isShown(anchors.cell.at)).toBe(n >= INSET_FROM_LAYERS);
    }
  });

  it("puts the hole label just above the top of the stack", () => {
    for (const n of MILESTONES) {
      const { root, anchors } = at(n);
      const top = plateSpans(root).at(-1)![1];
      const y = anchors.holes.at.getWorldPosition(new Vector3()).y;
      expect(y).toBeGreaterThan(top);
      expect(y - top).toBeLessThan(0.3);
    }
  });

  it("grows the stack over several frames, then asks for no more", () => {
    const scene = at(24);
    let frames = 0;
    while (scene.update({ layers: 286 }, { t: 0, dt: 1 / 60, still: false }) && frames < 600) frames++;
    expect(frames).toBeGreaterThan(10);
    expect(frames).toBeLessThan(600);
    expect(plateSpans(scene.root)).toHaveLength(286);
  });

  it("jumps straight to the new count under reduced motion", () => {
    const scene = at(24);
    expect(scene.update({ layers: 321 }, { t: 0, dt: 1 / 60, still: true })).toBe(false);
    expect(plateSpans(scene.root)).toHaveLength(321);
  });
});
