import { describe, expect, it } from "vitest";
import { Box3, InstancedMesh, Raycaster, Vector3, type Object3D } from "three";
import { isShown, nearestHit, paletteFrom, type Clock } from "../../../components/sceneModel";
import { STICK_MM, ZOOM_LEVELS } from "./stick";
import { buildZoom, type ZoomLabel } from "./zoomScene";

const palette = paletteFrom(() => [128, 128, 128]);
const IDS = ZOOM_LEVELS.map((l) => l.id);
const STEP: Clock = { t: 0, dt: 1 / 60, still: false };

/** Builds the scene and settles it at `level`. */
function at(level: number) {
  const scene = buildZoom(palette);
  scene.update({ level }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const shownLevels = (root: Object3D) => IDS.filter((id) => isShown(part(root, id)));
const shownLabels = (scene: ReturnType<typeof buildZoom>) =>
  (Object.keys(scene.anchors) as ZoomLabel[]).filter((id) => isShown(scene.anchors[id].at)).sort();
const worldBox = (o: Object3D) => new Box3().setFromObject(o);

const LABELS: readonly (readonly ZoomLabel[])[] = [
  ["length"],
  ["die", "epoxy"],
  ["banks", "pads"],
  ["bitLine", "senseAmps", "wordLine"],
  ["capacitor", "cellBitLine", "cellWordLine", "transistor"],
];

describe("zooming from the stick to one cell", () => {
  it("draws the stick at its real shape, 133.35 mm by 31.25 mm, with eight DRAM chips and 144 gold fingers", () => {
    const { root } = at(0);
    const board = worldBox(part(root, "board"));
    const size = board.getSize(new Vector3());
    expect(size.x / size.z).toBeCloseTo(STICK_MM.w / STICK_MM.h, 3);
    expect(part(root, "chips").children).toHaveLength(8);
    expect((part(root, "contacts") as InstancedMesh).count).toBe(144);
  });

  it.each(IDS.map((id, i) => [id, i] as const))("shows only the %s, with only its own labels, once it is reached", (_, i) => {
    const scene = at(i);
    expect(shownLevels(scene.root)).toEqual([IDS[i]]);
    expect(shownLabels(scene)).toEqual([...LABELS[i]!].sort());
  });

  it("marks a spot on every level but the last", () => {
    IDS.forEach((id, i) => {
      const { root } = at(i);
      const focus = part(root, id).getObjectByName("focus");
      expect(focus !== undefined && isShown(focus), id).toBe(i < IDS.length - 1);
    });
  });

  it.each(IDS.slice(0, -1).map((id, i) => [id, IDS[i + 1]!, i] as const))(
    "grows the %s's next level, the %s, out of the marked spot",
    (id, next, i) => {
      const scene = at(i);
      const spot = worldBox(part(scene.root, id).getObjectByName("focus")!);
      scene.update({ level: i + 1 }, STEP);
      scene.root.updateWorldMatrix(true, true);
      const grown = worldBox(part(scene.root, next));
      const growing = worldBox(part(scene.root, id).getObjectByName("focus")!);
      const scale = growing.getSize(new Vector3()).x / spot.getSize(new Vector3()).x;
      expect(scale).toBeGreaterThan(1);
      const slack = 1e-6;
      expect(grown.min.x).toBeGreaterThanOrEqual(growing.min.x - slack);
      expect(grown.max.x).toBeLessThanOrEqual(growing.max.x + slack);
      expect(grown.min.z).toBeGreaterThanOrEqual(growing.min.z - slack);
      expect(grown.max.z).toBeLessThanOrEqual(growing.max.z + slack);
    },
  );

  it("passes through every level in between on the way down, and stops asking for frames once it arrives", () => {
    const scene = at(0);
    const seen = new Set<string>();
    let moving = true;
    for (let frame = 1; frame < 600 && moving; frame++) {
      moving = scene.update({ level: 4 }, { ...STEP, t: frame / 60 });
      for (const id of shownLevels(scene.root)) seen.add(id);
    }
    expect(moving).toBe(false);
    expect([...seen].sort()).toEqual([...IDS].sort());
    expect(shownLevels(scene.root)).toEqual(["cell"]);
  });

  it("hides every label while it zooms", () => {
    const scene = at(0);
    scene.update({ level: 1 }, STEP);
    expect(shownLabels(scene)).toEqual([]);
  });

  it("jumps straight to the level under reduced motion, and asks for no more frames", () => {
    const scene = at(0);
    expect(scene.update({ level: 3 }, { ...STEP, still: true })).toBe(false);
    expect(shownLevels(scene.root)).toEqual(["array"]);
  });

  it("zooms into a cell that holds a 1, as the last level says, among cells that hold 0s and 1s", () => {
    const { root } = at(3);
    const spot = worldBox(part(root, "array").getObjectByName("focus")!);
    const cells = part(root, "cells").children;
    const charged = cells.filter((c) => c.getObjectByName("charge")!.visible);
    expect(charged.length).toBeGreaterThan(0);
    expect(charged.length).toBeLessThan(cells.length);
    const inSpot = cells.filter((c) => spot.containsPoint(c.getObjectByName("capacitor")!.getWorldPosition(new Vector3()).setY(spot.min.y)));
    expect(inSpot).toHaveLength(1);
    expect(inSpot[0]!.getObjectByName("charge")!.visible).toBe(true);
    expect(isShown(part(root, "one-cell").getObjectByName("charge")!)).toBe(false);
    expect(isShown(at(4).root.getObjectByName("one-cell")!.getObjectByName("charge")!)).toBe(true);
  });

  it("turns a tap on the yellow box into a zoom, and a tap elsewhere into nothing", () => {
    const tap = (level: number, aim: (root: Object3D) => Vector3) => {
      const { root, pick } = at(level);
      const p = aim(root);
      const hit = nearestHit(root, new Raycaster(new Vector3(p.x, 20, p.z), new Vector3(0, -1, 0)));
      return hit ? pick!(hit) : null;
    };
    const spotCenter = (id: string) => (root: Object3D) => worldBox(part(root, id).getObjectByName("focus")!).getCenter(new Vector3());
    IDS.slice(0, -1).forEach((id, i) => expect(tap(i, spotCenter(id)), id).toBe("focus"));
    expect(tap(0, (root) => worldBox(part(root, "board")).min.clone().setZ(0).add(new Vector3(0.3, 0, 0)))).toBe(null);
  });
});
