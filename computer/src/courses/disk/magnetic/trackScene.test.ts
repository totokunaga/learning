import { describe, expect, it } from "vitest";
import { Box3, Quaternion, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { isShown, paletteFrom, type Clock } from "../../../components/sceneModel";
import { partlyWritten, readTrack, writeTrack, type Bit, type Pole } from "./track";
import { buildTrack, REGIONS, type TrackState } from "./trackScene";

const palette = paletteFrom((cssVar) => (cssVar === "--bad" ? [248, 113, 113] : cssVar === "--electron" ? [56, 189, 248] : [128, 128, 128]));
const STEP: Clock = { t: 0, dt: 1 / 60, still: false };
const BYTE: Bit[] = [1, 0, 1, 1, 0, 0, 1, 0];

/** Builds the scene and poses it, letting every flip settle. */
function at(state: TrackState) {
  const scene = buildTrack(palette);
  scene.update(state, { t: 0, dt: 0, still: false });
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
/** Which way `o` points, up or down, from where its tip faces in the world. Arrows are built pointing up. */
const pointing = (o: Object3D): Pole => (new Vector3(0, 1, 0).applyQuaternion(o.getWorldQuaternion(new Quaternion())).y > 0 ? "up" : "down");
const arrowPoints = (root: Object3D, i: number) => pointing(part(root, `arrow-${i}`));
const topColor = (root: Object3D, i: number) => ((part(root, `region-${i}-top`) as Mesh).material as MeshStandardMaterial).color;
const markedFlips = (root: Object3D) => Array.from({ length: REGIONS - 1 }, (_, k) => k + 1).filter((i) => isShown(part(root, `flip-${i}`)));

describe("the 3D track", () => {
  const regions = writeTrack(BYTE);

  it("points each region's arrow the way the track is magnetized", () => {
    const { root } = at({ regions, headX: 0, head: "write" });
    regions.forEach((pole, i) => expect(arrowPoints(root, i), `region ${i}`).toBe(pole));
  });

  it("shows north on top of a region that points up and south on top of one that points down", () => {
    const { root } = at({ regions, headX: 0, head: "write" });
    regions.forEach((pole, i) => {
      if (i === 0) return;
      const want = pole === "up" ? palette.bad : palette.electron;
      expect(topColor(root, i).toArray().map((c, k) => c - want.toArray()[k]!).every((d) => Math.abs(d) < 1e-6), `region ${i}`).toBe(true);
    });
  });

  it("marks a flip at the start of every region that holds a 1, and nowhere else", () => {
    const { root } = at({ regions, headX: 0, head: "write" });
    expect(markedFlips(root)).toEqual(readTrack(regions).pulses.map((p) => p.boundary));
    expect(markedFlips(at({ regions: writeTrack([0, 0, 0, 0, 0, 0, 0, 0]), headX: 0, head: "write" }).root)).toEqual([]);
  });

  it("marks only the flips the read head has already passed", () => {
    const { root } = at({ regions, headX: 3.5, head: "read", flipsUpTo: 3.5 });
    expect(markedFlips(root)).toEqual([1, 3]);
  });

  it("keeps the head over the region it is writing", () => {
    for (const headX of [0, 2.5, 6.25, REGIONS]) {
      const { root } = at({ regions, headX, head: "write", field: "up" });
      const x = part(root, "head").getWorldPosition(new Vector3()).x;
      expect(x).toBeCloseTo(headX, 6);
      const track = new Box3().setFromObject(part(root, "track"));
      expect(x).toBeGreaterThanOrEqual(track.min.x - 1e-6);
      expect(x).toBeLessThanOrEqual(track.max.x + 1e-6);
    }
  });

  it("shows the write head's field only while it writes, pointing the way it magnetizes", () => {
    const field = (state: TrackState) => {
      const { root } = at(state);
      const f = part(root, "field");
      return isShown(f) ? pointing(f) : null;
    };
    expect(field({ regions, headX: 2, head: "write", field: "up" })).toBe("up");
    expect(field({ regions, headX: 2, head: "write", field: "down" })).toBe("down");
    expect(field({ regions, headX: 2, head: "write" })).toBe(null);
    expect(field({ regions, headX: 2, head: "read", field: "up" })).toBe(null);
  });

  it("flips each region as the write head passes it", () => {
    const after = writeTrack([0, 1, 0, 0, 1, 0, 0, 0]);
    const { root } = at({ regions: partlyWritten(regions, after, 4), headX: 4, head: "write" });
    after.forEach((pole, i) => expect(arrowPoints(root, i), `region ${i}`).toBe(i < 4 ? pole : regions[i]));
  });

  it("turns a flipping arrow over several frames, then stops asking for frames", () => {
    const scene = at({ regions, headX: 0, head: "write" });
    const flipped = regions.map((p, i) => (i === 3 ? (p === "up" ? "down" : "up") : p));
    expect(scene.update({ regions: flipped, headX: 0, head: "write" }, STEP)).toBe(true);
    let frames = 1;
    while (scene.update({ regions: flipped, headX: 0, head: "write" }, STEP)) frames++;
    expect(frames).toBeGreaterThan(10);
    scene.root.updateWorldMatrix(true, true);
    expect(arrowPoints(scene.root, 3)).toBe(flipped[3]);
  });

  it("snaps to the end state under reduced motion", () => {
    const scene = at({ regions, headX: 0, head: "write" });
    const flipped = writeTrack([0, 1, 0, 0, 1, 0, 0, 0]);
    expect(scene.update({ regions: flipped, headX: 0, head: "write" }, { ...STEP, still: true })).toBe(false);
    scene.root.updateWorldMatrix(true, true);
    flipped.forEach((pole, i) => expect(arrowPoints(scene.root, i)).toBe(pole));
  });

  it("puts each bit's label under the region that holds it", () => {
    const { root, anchors } = at({ regions, headX: 0, head: "write" });
    for (let i = 0; i < REGIONS - 1; i++) {
      const box = new Box3().setFromObject(part(root, `region-${i + 1}`));
      const x = anchors[`bit${i as 0}`].at.getWorldPosition(new Vector3()).x;
      expect(x).toBeGreaterThan(box.min.x);
      expect(x).toBeLessThan(box.max.x);
    }
  });
});
