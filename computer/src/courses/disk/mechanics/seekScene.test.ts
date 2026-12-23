import { describe, expect, it } from "vitest";
import { Raycaster, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { isShown, nearestHit, paletteFrom } from "../../../components/sceneModel";
import { PLATTER, SECTORS, sectorSpanDeg, TRACKS, trackRadius } from "./disk";
import { buildSeek, sectorOf, type SeekState } from "./seekScene";

const palette = paletteFrom((cssVar) => (cssVar === "--warn" ? [251, 191, 36] : cssVar === "--accent" ? [94, 234, 212] : [128, 128, 128]));
const IDLE: SeekState = { platterDeg: 0, track: 2, target: null, gapDeg: 0, busy: false };

function at(state: Partial<SeekState>) {
  const scene = buildSeek(palette);
  expect(scene.update({ ...IDLE, ...state }, { t: 0, dt: 0, still: false })).toBe(false);
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
/** The mean of a mesh's corners in the world. For a sector it lies on the line that halves the sector. */
const center = (o: Object3D) => {
  const position = (o as Mesh).geometry.getAttribute("position");
  const sum = new Vector3();
  for (let i = 0; i < position.count; i++) sum.add(new Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld));
  return sum.divideScalar(position.count);
};
/** Degrees clockwise from +x seen from above, from 0 up to 360. */
const angleOf = (p: Vector3) => (((Math.atan2(p.z, p.x) * 180) / Math.PI) % 360 + 360) % 360;
const angleGap = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const colorOf = (root: Object3D, tr: number, k: number) => ((part(root, `sector-${tr}-${k}`) as Mesh).material as MeshStandardMaterial).color;

describe("the 3D platter and arm", () => {
  it("swings the head over whichever track the arm is on, including partway between two", () => {
    for (const track of [0, 1, 2.5, 3, TRACKS - 1]) {
      const head = part(at({ track }).root, "head").getWorldPosition(new Vector3());
      expect(Math.hypot(head.x, head.z), `track ${track}`).toBeCloseTo(trackRadius(track), 6);
    }
  });

  it("turns every sector with the platter", () => {
    for (const platterDeg of [0, -77, -200]) {
      const { root } = at({ platterDeg });
      for (const [tr, k] of [[0, 0], [2, 5], [4, 15]] as const) {
        const want = (k + 0.5) * sectorSpanDeg(tr) + platterDeg;
        expect(angleGap(angleOf(center(part(root, `sector-${tr}-${k}`))), want), `track ${tr} sector ${k}`).toBeLessThan(0.5);
      }
    }
  });

  it("colors the sector being read, and only that one, and changes its color once the read is done", () => {
    const waiting = at({ target: { track: 3, sector: 4, done: false }, gapDeg: 90, busy: true }).root;
    const done = at({ target: { track: 3, sector: 4, done: true } }).root;
    expect(colorOf(waiting, 3, 4).equals(palette.warn)).toBe(true);
    expect(colorOf(done, 3, 4).equals(palette.accent)).toBe(true);
    SECTORS.forEach((count, tr) => {
      for (let k = 0; k < count; k++) if (tr !== 3 || k !== 4) expect(colorOf(waiting, tr, k).equals(palette.warn), `${tr}-${k}`).toBe(false);
    });
  });

  it("marks the stretch of track from the head to the sector it waits for, and shortens it as the sector comes around", () => {
    const shown = (gapDeg: number) => {
      const { root } = at({ track: 3, target: { track: 3, sector: 0, done: false }, gapDeg, busy: true });
      const dashes = part(root, "gap").children.filter(isShown);
      for (const d of dashes) expect(Math.hypot(d.getWorldPosition(new Vector3()).x, d.getWorldPosition(new Vector3()).z)).toBeCloseTo(trackRadius(3), 6);
      return { root, dashes };
    };
    const { root, dashes } = shown(180);
    const head = angleOf(part(root, "head").getWorldPosition(new Vector3()));
    const angles = dashes.map((d) => angleGap(angleOf(d.getWorldPosition(new Vector3())), head));
    expect(Math.min(...angles)).toBeLessThan(5);
    expect(Math.max(...angles)).toBeGreaterThan(170);
    expect(shown(45).dashes.length).toBeLessThan(dashes.length / 3);
    expect(shown(0).dashes.length).toBe(0);
    expect(isShown(part(at({}).root, "gap"))).toBe(false);
  });

  it("turns a tap on a sector into that sector, and a tap on the hub into nothing", () => {
    const { root, pick } = at({ platterDeg: -40 });
    const tap = (x: number, z: number) => {
      const hit = nearestHit(root, new Raycaster(new Vector3(x, 500, z), new Vector3(0, -1, 0)));
      expect(hit).not.toBeNull();
      return pick!(hit!);
    };
    const r = trackRadius(1);
    const a = ((1.5 * sectorSpanDeg(1) - 40) * Math.PI) / 180;
    expect(sectorOf(tap(r * Math.cos(a), r * Math.sin(a))!)).toEqual({ track: 1, sector: 1 });
    expect(tap(0, 0)).toBe(null);
    expect(tap(PLATTER.r - 3, 0)).toBe(null);
  });
});
