import { describe, expect, it } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { buildLadder, FIRST_RUNG, LEVELS, type LadderLabel } from "./ladderScene";

const palette = paletteFrom(() => [128, 128, 128]);
const RUNGS = LEVELS.map((_, i) => FIRST_RUNG + i);

function at(rung: number) {
  const scene = buildLadder(palette);
  scene.update({ rung }, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const boxOf = (o: Object3D) => new Box3().setFromObject(o);

describe("the size ladder in 3D", () => {
  it.each(RUNGS)("shows only the picture of rung %s once it settles, with its two labels", (rung) => {
    const { root, anchors } = at(rung);
    const id = LEVELS[rung - FIRST_RUNG]!;
    for (const other of LEVELS) expect(isShown(part(root, other)), other).toBe(other === id);
    const shown = (Object.keys(anchors) as LadderLabel[]).filter((a) => isShown(anchors[a].at));
    expect(shown.sort()).toEqual([`${id}Child`, `${id}Self`]);
  });

  it("draws every picture at about the same size, so the camera frames each one alike", () => {
    const { root } = at(FIRST_RUNG);
    for (const id of LEVELS) {
      const size = boxOf(part(root, id)).getSize(new Vector3());
      expect(size.x, id).toBeGreaterThan(2.5);
      expect(Math.max(size.x, size.y, size.z), id).toBeLessThanOrEqual(6 + 1e-6);
    }
  });

  it("marks the rung below inside each picture", () => {
    const { root } = at(FIRST_RUNG);
    for (const id of LEVELS) {
      const level = boxOf(part(root, id));
      const mark = boxOf(part(root, `${id}Mark`));
      expect(level.containsBox(mark), id).toBe(true);
    }
  });

  it("puts 8 dies in the package and 4 planes on the die", () => {
    const { root } = at(5);
    expect(part(root, "dies").children).toHaveLength(8);
    expect(part(root, "planes").children).toHaveLength(4);
  });

  it("zooms out by shrinking each picture into its mark on the next one", () => {
    const scene = at(1);
    let frames = 0;
    while (scene.update({ rung: 2 }, { t: 0, dt: 1 / 60, still: false })) {
      frames++;
      scene.root.updateWorldMatrix(true, true);
      const page = part(scene.root, "page");
      const block = part(scene.root, "block");
      if (!isShown(page) || !isShown(block)) continue;
      /** Mid-zoom, the page sits where the block marks it, at the mark's size. */
      const mark = boxOf(part(scene.root, "blockMark"));
      const strip = boxOf(page);
      expect(strip.getCenter(new Vector3()).distanceTo(mark.getCenter(new Vector3()))).toBeLessThan(0.15 * mark.getSize(new Vector3()).x);
      expect(strip.getSize(new Vector3()).x / mark.getSize(new Vector3()).x).toBeCloseTo(1, 1);
    }
    expect(frames).toBeGreaterThan(10);
    expect(isShown(part(scene.root, "page"))).toBe(false);
    expect(isShown(part(scene.root, "block"))).toBe(true);
  });

  it("hides the labels while it zooms", () => {
    const scene = at(2);
    scene.update({ rung: 3 }, { t: 0, dt: 1 / 60, still: false });
    expect(Object.values(scene.anchors).some((a) => isShown(a.at))).toBe(false);
  });

  it("jumps straight there under reduced motion and asks for no more frames", () => {
    const scene = at(1);
    expect(scene.update({ rung: 5 }, { t: 0, dt: 1 / 60, still: true })).toBe(false);
    expect(isShown(part(scene.root, "package"))).toBe(true);
    expect(isShown(part(scene.root, "page"))).toBe(false);
  });
});
