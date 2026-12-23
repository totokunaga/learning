import { describe, expect, it } from "vitest";
import { Box3, Color, Raycaster, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { isShown, nearestHit, paletteFrom, type Clock } from "../../../components/sceneModel";
import { buildChipLayers, type ChipState } from "./chipLayersScene";
import { ALL_LEVELS, LEFT, METALS, SHORT, SILICON_TOP } from "./chipStack";

const palette = paletteFrom(() => [40, 40, 60]);
const SETTLE: Clock = { t: 0, dt: 0, still: false };
const BASE: ChipState = { selected: "bottom", insulated: true, metal: "copper" };

function at(state: ChipState) {
  const scene = buildChipLayers(palette);
  scene.update(state, SETTLE);
  scene.root.updateWorldMatrix(true, true);
  return scene;
}
const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const colorOf = (o: Object3D) => ((o as Mesh).material as MeshStandardMaterial).color;
const firstMesh = (root: Object3D, layer: string) => part(root, layer).children.find((c) => (c as Mesh).isMesh)!;
/** The same drawing-unit mapping the scene uses: 40 units to 1, x centered, y up from the silicon. */
const toScene = (x: number, y: number) => new Vector3((x - 320) / 40, (SILICON_TOP - y) / 40, 10);

describe("the chip cross-section", () => {
  it("shows the selected layer in full color and dims the others", () => {
    const { root } = at(BASE);
    expect(colorOf(part(root, "wire-a")).getHex()).toBe(new Color(METALS.copper.color).getHex());
    expect(colorOf(firstMesh(root, "contacts")).getHex()).not.toBe(new Color("#9ca3af").getHex());
    const contacts = at({ ...BASE, selected: "contacts" }).root;
    expect(colorOf(firstMesh(contacts, "contacts")).getHex()).toBe(new Color("#9ca3af").getHex());
  });

  it("colors the wires as aluminum once the student switches metals", () => {
    const { root } = at({ ...BASE, metal: "aluminum" });
    expect(colorOf(part(root, "wire-a")).getHex()).toBe(new Color(METALS.aluminum.color).getHex());
  });

  it("keeps wires A and B apart while the insulation is in, and lets them touch without it", () => {
    const gap = (state: ChipState) => {
      const { root } = at(state);
      return new Box3().setFromObject(part(root, "wire-b")).min.x - new Box3().setFromObject(part(root, "wire-a")).max.x;
    };
    expect(gap(BASE)).toBeGreaterThan(0.2);
    expect(Math.abs(gap({ ...BASE, insulated: false }))).toBeLessThan(1e-6);
  });

  it("shows the short and hides the insulation only after it is removed", () => {
    const inside = at(BASE).root;
    expect(isShown(part(inside, "insulation-fill"))).toBe(true);
    expect(isShown(part(inside, "short"))).toBe(false);
    const removed = at({ ...BASE, insulated: false }).root;
    expect(isShown(part(removed, "insulation-fill"))).toBe(false);
    expect(isShown(part(removed, "short"))).toBe(true);
  });

  it("picks the layer under a click, and the insulation only where nothing else is", () => {
    const { root, pick } = at(BASE);
    const tap = (x: number, y: number) => {
      const hit = nearestHit(root, new Raycaster(toScene(x, y), new Vector3(0, 0, -1)));
      return hit && pick!(hit);
    };
    const bottom = ALL_LEVELS[0]!;
    expect(tap(SHORT.a, bottom.y + bottom.h / 2)).toBe("bottom");
    expect(tap(LEFT + 2, SILICON_TOP + 40)).toBe("transistors");
    expect(tap(LEFT + 2, 18)).toBe("insulation");
  });

  it("settles and asks for no more frames", () => {
    const scene = at(BASE);
    expect(scene.update({ ...BASE, insulated: false }, { t: 0, dt: 1 / 60, still: true })).toBe(false);
    expect(scene.update({ ...BASE, metal: "aluminum" }, { t: 0, dt: 1 / 60, still: false })).toBe(true);
  });
});
