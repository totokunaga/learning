import { describe, expect, it } from "vitest";
import { Vector3, type Mesh, type Object3D } from "three";
import { isShown, paletteFrom } from "../../../components/sceneModel";
import { buildRpm, HEAD_DEG, type RpmState } from "./rpmScene";

const palette = paletteFrom(() => [128, 128, 128]);

function at(state: RpmState) {
  const scene = buildRpm(palette);
  expect(scene.update(state, { t: 0, dt: 0, still: false })).toBe(false);
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const corners = (o: Object3D) => {
  const position = (o as Mesh).geometry.getAttribute("position");
  return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld));
};
/** Degrees clockwise from +x seen from above. */
const angleOf = (p: Vector3) => (Math.atan2(p.z, p.x) * 180) / Math.PI;
const angleGap = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

describe("the 3D platter for rotational latency", () => {
  it("shows the sector the head waits for only while it waits", () => {
    expect(isShown(part(at({ platterDeg: 0, waitingDeg: 40 }).root, "waiting"))).toBe(true);
    expect(isShown(part(at({ platterDeg: 0, waitingDeg: null }).root, "waiting"))).toBe(false);
  });

  it("starts the waiting sector where the state puts it on the platter, and turns it with the platter", () => {
    for (const [platterDeg, waitingDeg] of [
      [0, 40],
      [-90, 300],
      [-1234, 17],
    ] as const) {
      const leading = corners(part(at({ platterDeg, waitingDeg }).root, "waiting")).map(angleOf);
      const gaps = leading.map((a) => angleGap(a, waitingDeg + platterDeg));
      expect(Math.min(...gaps)).toBeLessThan(1e-6);
    }
  });

  it("brings the waiting sector's leading edge under the head once the platter has turned through the gap", () => {
    const gap = 130;
    const start = -50;
    const waitingDeg = HEAD_DEG + gap - start;
    const { root } = at({ platterDeg: start - gap, waitingDeg });
    const head = part(root, "head").getWorldPosition(new Vector3());
    const r = Math.hypot(head.x, head.z);
    const sector = corners(part(root, "waiting"));
    const radii = sector.map((p) => Math.hypot(p.x, p.z));
    expect(r).toBeGreaterThan(Math.min(...radii));
    expect(r).toBeLessThan(Math.max(...radii));
    expect(angleGap(angleOf(head), HEAD_DEG)).toBeLessThan(1e-6);
    expect(Math.min(...sector.map((p) => angleGap(angleOf(p), HEAD_DEG)))).toBeLessThan(1e-6);
  });
});
