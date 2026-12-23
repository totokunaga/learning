import { describe, expect, it } from "vitest";
import { Box3, InstancedMesh, Matrix4, Vector3, type Object3D } from "three";
import { isShown, paletteFrom, type Clock } from "../../../components/sceneModel";
import { DIES, FAB_STEP_IDS, PRINT_LAYERS, buildFabrication, type FabState, type FabStepId } from "./fabricationScene";

const palette = paletteFrom(() => [128, 128, 128]);
const DONE = PRINT_LAYERS.length;
/** The part called `name` in `step`. Steps reuse names, such as two crucibles of melt. */
const part = (root: Object3D, step: FabStepId, name: string) => root.getObjectByName(step)!.getObjectByName(name)!;
/** Where `o` sits in the world, as a box. */
const box = (o: Object3D) => {
  let top = o;
  while (top.parent) top = top.parent;
  top.updateWorldMatrix(true, true);
  return new Box3().setFromObject(o);
};
const shownNamed = (root: Object3D, name: string) => {
  const found: Object3D[] = [];
  root.traverse((o) => o.name === name && isShown(o) && found.push(o));
  return found;
};
const height = (o: Object3D) => box(o).getSize(new Vector3()).y;

/** A scene showing `step`, with a clock the test moves by hand. */
function open(step: FabStepId, phase = 0) {
  const scene = buildFabrication(palette);
  let t = 10;
  const state = (): FabState => ({ step, phase });
  scene.update(state(), { t, dt: 1 / 60, still: false });
  return {
    scene,
    /** Moves the clock on `seconds` and returns whether the scene asks for another frame. */
    wait(seconds: number, next: Partial<FabState> = {}) {
      t += seconds;
      if (next.phase !== undefined) phase = next.phase;
      return scene.update(state(), { t, dt: 1 / 60, still: false });
    },
  };
}

describe("the fabrication steps", () => {
  it.each(FAB_STEP_IDS)("shows the %s step and nothing from the other steps", (step) => {
    const { scene } = open(step);
    for (const id of FAB_STEP_IDS) expect(isShown(scene.root.getObjectByName(id)!), id).toBe(id === step);
  });

  it("shows each step's labels only on that step, once its animation ends", () => {
    const scene = buildFabrication(palette);
    for (const step of FAB_STEP_IDS) {
      scene.update({ step, phase: DONE }, { t: 0, dt: 0, still: true });
      const shown = Object.entries(scene.anchors)
        .filter(([, a]) => isShown(a.at))
        .map(([id]) => id);
      expect(shown.length, step).toBeGreaterThan(0);
      for (const id of shown) expect(id.startsWith(step), `${id} on ${step}`).toBe(true);
    }
  });

  it("draws as many dies on the wafer as the label counts, each one fully on the wafer", () => {
    const { scene } = open("dice");
    const wafer = part(scene.root, "dice", "wafer") as InstancedMesh;
    const dies = part(scene.root, "dice", "dies") as InstancedMesh;
    expect(dies.count + 1).toBe(DIES.length);
    expect(DIES.length).toBeGreaterThan(30);
    /** Dies and wafer share one tilted frame, so compare them in it: the wafer is a disc centered on its origin. */
    wafer.geometry.computeBoundingBox();
    const radius = wafer.geometry.boundingBox!.max.x;
    dies.geometry.computeBoundingBox();
    const matrix = new Matrix4();
    const local = new Box3();
    for (let n = 0; n < dies.count; n++) {
      dies.getMatrixAt(n, matrix);
      local.copy(dies.geometry.boundingBox!).applyMatrix4(matrix);
      for (const [x, z] of [
        [local.min.x, local.min.z],
        [local.max.x, local.min.z],
        [local.min.x, local.max.z],
        [local.max.x, local.max.z],
      ])
        expect(Math.hypot(x!, z!), `die ${n}`).toBeLessThan(radius);
    }
  });

  it("lifts one die off the wafer and shows it larger", () => {
    const { scene, wait } = open("dice");
    const picked = part(scene.root, "dice", "picked");
    const before = box(picked).getSize(new Vector3()).x;
    wait(3);
    const after = box(picked).getSize(new Vector3()).x;
    expect(after).toBeGreaterThan(2 * before);
    expect(box(picked).intersectsBox(box(part(scene.root, "dice", "wafer")))).toBe(false);
  });

  it("grows the ingot out of the melt, so it ends taller than it starts", () => {
    const { scene, wait } = open("ingot");
    const ingot = part(scene.root, "ingot", "crystal");
    const start = height(ingot);
    wait(5);
    const grown = height(ingot);
    expect(grown).toBeGreaterThan(start + 1);
    expect(box(ingot).min.y).toBeCloseTo(box(part(scene.root, "ingot", "melt")).max.y, 1);
  });

  it("prints each layer through its own mask, then shows all three with no mask", () => {
    const { scene, wait } = open("print", 0);
    const layer = (k: number) => part(scene.root, "print", `layer-${PRINT_LAYERS[k]!.kind}`);
    expect(shownNamed(scene.root, "mask")).toHaveLength(1);
    expect(isShown(layer(0))).toBe(false);
    wait(1.2);
    expect(isShown(layer(0))).toBe(true);
    expect(isShown(layer(1))).toBe(false);
    wait(1.5, { phase: DONE });
    expect(shownNamed(scene.root, "mask")).toHaveLength(0);
    for (let k = 0; k < DONE; k++) expect(isShown(layer(k)), PRINT_LAYERS[k]!.kind).toBe(true);
  });

  it("drops the die onto the package and the lid over the die", () => {
    const { scene, wait } = open("package");
    expect(isShown(part(scene.root, "package", "lid"))).toBe(false);
    expect(wait(3)).toBe(false);
    const die = box(part(scene.root, "package", "die"));
    const lid = box(part(scene.root, "package", "lid"));
    const substrate = box(part(scene.root, "package", "substrate"));
    expect(lid.containsBox(die)).toBe(true);
    expect(die.intersectsBox(substrate)).toBe(true);
    expect(die.min.y).toBeGreaterThan(substrate.min.y);
  });

  it("stops asking for frames once a step's entrance ends, and keeps asking while something loops", () => {
    for (const step of ["sand", "dice", "package"] as const) expect(open(step).wait(4), step).toBe(false);
    for (const step of ["purify", "ingot", "wafer"] as const) expect(open(step).wait(4), step).toBe(true);
  });

  it.each(FAB_STEP_IDS)("holds the %s step still under reduced motion and asks for no more frames", (step) => {
    const scene = buildFabrication(palette);
    const still: Clock = { t: 0, dt: 1 / 60, still: true };
    expect(scene.update({ step, phase: DONE }, still)).toBe(false);
    const before: Vector3[] = [];
    scene.root.traverse((o) => before.push(o.getWorldPosition(new Vector3())));
    expect(scene.update({ step, phase: DONE }, { ...still, t: 5 })).toBe(false);
    const after: Vector3[] = [];
    scene.root.traverse((o) => after.push(o.getWorldPosition(new Vector3())));
    expect(after).toEqual(before);
  });
});
