import { describe, expect, it } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { isShown, paletteFrom, type Clock } from "../../../components/sceneModel";
import { buildGateDriver, type GateDriverState } from "./gateDriverScene";
import { V_TH } from "./gateCharge";

const palette = paletteFrom(() => [128, 128, 128]);
const STEP: Clock = { t: 0, dt: 1 / 60, still: false };

function at(state: GateDriverState) {
  const scene = buildGateDriver(palette);
  scene.update(state, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}
const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
/** The lever's free end: the point of its box farthest from the pivot. */
function leverTip(root: Object3D): Vector3 {
  const lever = part(root, "lever");
  const pivot = lever.getWorldPosition(new Vector3());
  const box = new Box3().setFromObject(lever);
  const corners = [0, 1, 2, 3].map((i) => new Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, 0));
  return corners.reduce((far, c) => (c.distanceTo(pivot.setZ(0)) > far.distanceTo(pivot) ? c : far));
}
const gapTo = (root: Object3D, name: string) => new Box3().setFromObject(part(root, name)).distanceToPoint(leverTip(root));

describe("the gate driver", () => {
  it("points the switch at the line the student picked", () => {
    const up = at({ volts: 0, rail: "supply" }).root;
    expect(gapTo(up, "supply")).toBeLessThan(0.15);
    expect(gapTo(up, "ground")).toBeGreaterThan(1);
    const down = at({ volts: 1, rail: "ground" }).root;
    expect(gapTo(down, "ground")).toBeLessThan(0.15);
    expect(gapTo(down, "supply")).toBeGreaterThan(1);
  });

  it.each([
    [0.5, "supply", true],
    [0.5, "ground", true],
    [1, "supply", false],
    [0, "ground", false],
  ] as const)("at %s V wired to %s, shows current in the wire: %s", (volts, rail, flowing) => {
    expect(isShown(part(at({ volts, rail }).root, "current"))).toBe(flowing);
  });

  it("carries electrons up from the gate while charging, and back down while discharging", () => {
    const rise = (state: GateDriverState) => {
      const scene = at(state);
      const dots = part(scene.root, "current").children;
      /** Dots on the plug, the vertical run above the gate, away from its ends so none wraps around in one frame. */
      const onPlug = dots.flatMap((d, i) => (Math.abs(d.position.x) < 1e-6 && d.position.y > 1 && d.position.y < 2 ? [i] : []));
      const before = onPlug.map((i) => dots[i]!.position.y);
      scene.update(state, STEP);
      return onPlug.map((i, k) => dots[i]!.position.y - before[k]!);
    };
    const charging = rise({ volts: 0.3, rail: "supply" });
    const discharging = rise({ volts: 0.7, rail: "ground" });
    expect(charging.length).toBeGreaterThan(0);
    expect(discharging.length).toBeGreaterThan(0);
    for (const d of charging) expect(d).toBeGreaterThan(0);
    for (const d of discharging) expect(d).toBeLessThan(0);
  });

  it("has a channel only once the gate passes the threshold voltage", () => {
    expect(isShown(part(at({ volts: V_TH - 0.05, rail: "supply" }).root, "channel"))).toBe(false);
    expect(isShown(part(at({ volts: V_TH + 0.05, rail: "supply" }).root, "channel"))).toBe(true);
  });

  it("holds still under reduced motion and asks for no more frames", () => {
    const scene = at({ volts: 0.5, rail: "supply" });
    const still = { t: 0, dt: 1 / 60, still: true };
    expect(scene.update({ volts: 0.5, rail: "ground" }, still)).toBe(false);
    const before = part(scene.root, "current").children.map((c) => c.position.clone());
    scene.update({ volts: 0.5, rail: "ground" }, { ...still, t: 3 });
    expect(part(scene.root, "current").children.map((c) => c.position.clone())).toEqual(before);
  });
});
