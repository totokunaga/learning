import { describe, expect, it } from "vitest";
import { Box3, Raycaster, Vector3, type Object3D } from "three";
import { isShown, nearestHit, paletteFrom, type Clock } from "../../../components/sceneModel";
import { buildCrossSection, type CrossSectionLabel } from "./crossSectionScene";
import { V_TH } from "./gateCharge";

const palette = paletteFrom(() => [128, 128, 128]);
const STEP: Clock = { t: 0, dt: 1 / 60, still: false };

/** Builds the scene and poses it at `volts`, letting every eased part settle. */
function at(volts: number) {
  const scene = buildCrossSection(palette);
  scene.update({ volts }, { t: 0, dt: 0, still: false });
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const positions = (o: Object3D) => o.children.map((c) => c.getWorldPosition(new Vector3()));

describe("the MOSFET cross-section", () => {
  it.each([0, 0.2, V_TH])("has no channel at %s V, at or below the threshold", (volts) => {
    const { root, anchors } = at(volts);
    expect(isShown(part(root, "channel"))).toBe(false);
    expect(isShown(anchors.channel.at)).toBe(false);
  });

  it.each([V_TH + 0.01, 0.6, 1])("forms a channel at %s V, above the threshold", (volts) => {
    const { root, anchors } = at(volts);
    expect(isShown(part(root, "channel"))).toBe(true);
    expect(isShown(anchors.channel.at)).toBe(true);
  });

  it("labels each part next to that part", () => {
    const { root, anchors } = at(1);
    const labelled: Partial<Record<CrossSectionLabel, string>> = {
      body: "body",
      source: "source",
      drain: "drain",
      channel: "channel",
      oxide: "oxide",
      gate: "gate",
      battery: "battery",
      bulb: "bulb",
    };
    for (const [label, name] of Object.entries(labelled)) {
      const box = new Box3().setFromObject(part(root, name));
      expect(box.isEmpty(), name).toBe(false);
      expect(box.distanceToPoint(anchors[label as CrossSectionLabel].at.getWorldPosition(new Vector3())), label).toBeLessThan(0.75);
    }
  });

  it("moves electrons from the source toward the drain while it is on", () => {
    const { root, update } = at(1);
    const current = part(root, "current");
    const before = positions(current);
    update({ volts: 1 }, STEP);
    /** The channel is the strip just under the silicon's top surface, between the source and the drain. */
    const inChannel = before.flatMap((p, i) => (Math.abs(p.x) < 1.5 && p.y > -0.2 && p.y < 0 ? [i] : []));
    expect(inChannel.length).toBeGreaterThan(0);
    const after = positions(current);
    for (const i of inChannel) expect(after[i]!.x).toBeGreaterThan(before[i]!.x);
    expect(isShown(current)).toBe(true);
  });

  it("carries no current while it is off", () => {
    const { root, update } = at(0.2);
    const current = part(root, "current");
    const before = positions(current);
    update({ volts: 0.2 }, STEP);
    expect(isShown(current)).toBe(false);
    expect(positions(current)).toEqual(before);
  });

  it("holds still under reduced motion and asks for no more frames", () => {
    const scene = at(1);
    const still = { t: 0, dt: 1 / 60, still: true };
    expect(scene.update({ volts: 1 }, still)).toBe(false);
    const before = positions(scene.root);
    expect(scene.update({ volts: 1 }, { ...still, t: 5 })).toBe(false);
    expect(positions(scene.root)).toEqual(before);
    expect(scene.update({ volts: 1 }, STEP)).toBe(true);
  });

  it("turns a tap on the gate into a pick of the gate, and a tap on the silicon into nothing", () => {
    const { root, pick } = at(0);
    root.updateWorldMatrix(true, true);
    const tap = (x: number, y: number) => {
      const hit = nearestHit(root, new Raycaster(new Vector3(x, y, 10), new Vector3(0, 0, -1)));
      expect(hit).not.toBeNull();
      return pick!(hit!);
    };
    expect(tap(0, 0.6)).toBe("gate");
    expect(tap(0, -2.5)).toBe(null);
  });
});
