import { describe, expect, it } from "vitest";
import { Vector3, type Object3D } from "three";
import { isShown, paletteFrom, type Clock } from "../../../components/sceneModel";
import { buildDoping, type DopingState } from "./dopingScene";
import { LATTICE, START_HOLES, hop } from "./lattice";

const palette = paletteFrom((v) => (v === "--electron" ? [56, 189, 248] : v === "--warn" ? [251, 191, 36] : [128, 128, 128]));
const PURE: DopingState = { dopant: null, carrier: null, battery: false, holes: [] };
const N_TYPE: DopingState = { dopant: { symbol: "P", color: "electron" }, carrier: "electron", battery: false, holes: [] };
const P_TYPE: DopingState = { dopant: { symbol: "B", color: "warn" }, carrier: "hole", battery: false, holes: START_HOLES };
const SETTLE: Clock = { t: 0, dt: 0, still: false };

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const shown = (o: Object3D) => o.children.filter(isShown);
const run = (scene: ReturnType<typeof buildDoping>, state: DopingState, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) scene.update(state, { t, dt: 1 / 60, still: false });
};
const colorOf = (o: Object3D) => ((o as unknown as { material: { color: { getHex(): number } } }).material.color.getHex());

describe("the doping lattice", () => {
  it("shows every bond with its 2 electrons, and nothing free, in pure silicon", () => {
    const { root, update } = buildDoping(palette);
    update(PURE, SETTLE);
    expect(shown(part(root, "bonded"))).toHaveLength(2 * LATTICE.bonds.length);
    expect(isShown(part(root, "free"))).toBe(false);
    expect(isShown(part(root, "holes"))).toBe(false);
    expect(colorOf(part(root, "dopant0"))).toBe(colorOf(part(root, "atoms").children.find((a) => !a.name)!));
  });

  it("frees one electron per phosphorus atom in n-type silicon and colors the phosphorus", () => {
    const { root, update } = buildDoping(palette);
    update(N_TYPE, SETTLE);
    expect(shown(part(root, "free"))).toHaveLength(3);
    expect(shown(part(root, "bonded"))).toHaveLength(2 * LATTICE.bonds.length);
    expect(colorOf(part(root, "dopant1"))).toBe(palette.electron.getHex());
  });

  it("drifts the free electrons toward the + side only while the battery is connected", () => {
    const idle = buildDoping(palette);
    const driven = buildDoping(palette);
    idle.update(N_TYPE, SETTLE);
    driven.update(N_TYPE, SETTLE);
    run(idle, N_TYPE, 1);
    run(driven, { ...N_TYPE, battery: true }, 1);
    const xs = (s: typeof idle) => part(s.root, "free").children.map((c) => c.position.x);
    const gained = xs(driven).map((x, i) => x - xs(idle)[i]!);
    /** One second of drift, unless an electron wrapped around from the + end. */
    expect(gained.filter((g) => g > 0.5).length).toBeGreaterThanOrEqual(2);
  });

  it("leaves one electron missing from a bond for each boron atom in p-type silicon, with a ring where it was", () => {
    const { root, update } = buildDoping(palette);
    update(P_TYPE, SETTLE);
    const electrons = shown(part(root, "bonded"));
    expect(electrons).toHaveLength(2 * LATTICE.bonds.length - 3);
    const rings = part(root, "holes").children.filter((c) => c.name === "hole" && isShown(c));
    expect(rings).toHaveLength(3);
    const hidden = part(root, "bonded").children.filter((c) => !c.visible);
    for (const ring of rings) expect(Math.min(...hidden.map((e) => e.position.distanceTo(ring.position)))).toBeLessThan(1e-6);
  });

  it("moves each ring to its hole's new bond after a hop, and the bond it left gets its electron back", () => {
    const scene = buildDoping(palette);
    scene.update(P_TYPE, SETTLE);
    const moved = { ...P_TYPE, holes: hop(START_HOLES, true, () => 0) };
    run(scene, moved, 0.5);
    expect(shown(part(scene.root, "bonded"))).toHaveLength(2 * LATTICE.bonds.length - 3);
    const rings = part(scene.root, "holes").children.filter((c) => c.name === "hole");
    const hidden = part(scene.root, "bonded").children.filter((c) => !c.visible);
    for (const ring of rings) expect(Math.min(...hidden.map((e) => e.position.distanceTo(ring.position)))).toBeLessThan(1e-6);
    expect(part(scene.root, "holes").children.filter((c) => c.name === "hopper" && isShown(c))).toHaveLength(0);
  });

  it("holds still under reduced motion and asks for no more frames", () => {
    const scene = buildDoping(palette);
    const state = { ...N_TYPE, battery: true };
    scene.update(state, SETTLE);
    const still = { t: 1, dt: 1 / 60, still: true };
    expect(scene.update(state, still)).toBe(false);
    const before = part(scene.root, "free").children.map((c) => c.getWorldPosition(new Vector3()));
    expect(scene.update(state, { ...still, t: 4 })).toBe(false);
    expect(part(scene.root, "free").children.map((c) => c.getWorldPosition(new Vector3()))).toEqual(before);
    expect(scene.update(state, { t: 4, dt: 1 / 60, still: false })).toBe(true);
  });
});
