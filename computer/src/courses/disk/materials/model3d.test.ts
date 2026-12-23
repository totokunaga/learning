import { describe, expect, it } from "vitest";
import { Box3, Mesh, Vector3 } from "three";
import { HDD_PARTS, SSD_PARTS } from "./parts";
import { FADED_OPACITY, meshesByPart, partAt, partLook } from "./model3d";
import { buildHdd, CASE, HUB_R, PLATTER, PLATTER_CENTER } from "./hdd3d";
import { BOARD, buildSsd } from "./ssd3d";

const drives = [
  ["HDD", buildHdd, HDD_PARTS],
  ["SSD", buildSsd, SSD_PARTS],
] as const;

describe.each(drives)("the 3D %s", (_, build, ids) => {
  it("has something to point at for every part in the list", () => {
    const byPart = meshesByPart(build().root, ids);
    for (const id of ids) expect(byPart.get(id)!.length, id).toBeGreaterThan(0);
  });

  it("names a listed part for every mesh, so hovering never comes up empty", () => {
    build().root.traverse((o) => {
      if (o instanceof Mesh) expect(partAt(o, ids), o.uuid).not.toBeNull();
    });
  });

  it("gives every mesh its own material, so lighting up one part leaves the others dark", () => {
    const materials = new Set<unknown>();
    let meshes = 0;
    build().root.traverse((o) => {
      if (o instanceof Mesh) {
        meshes++;
        materials.add(o.material);
      }
    });
    expect(materials.size).toBe(meshes);
  });
});

describe("the 3D HDD", () => {
  it("is the size of a 3.5-inch drive", () => {
    const size = new Box3().setFromObject(buildHdd().root, true).getSize(new Vector3());
    expect(size.x).toBeCloseTo(CASE.w, 0);
    expect(size.z).toBeCloseTo(CASE.l, 0);
    expect(size.y).toBeLessThanOrEqual(CASE.h + 0.5);
  });

  it("keeps every head over the platter, between the hub and the edge, through a whole swing", () => {
    const hdd = buildHdd();
    for (let s = 0; s < 6; s += 0.1) {
      hdd.tick(s);
      for (const head of hdd.headPositions()) {
        const r = Math.hypot(head.x - PLATTER_CENTER.x, head.z - PLATTER_CENTER.z);
        expect(r).toBeGreaterThan(HUB_R + 5);
        expect(r).toBeLessThan(PLATTER.r - 2);
      }
    }
  });

  it("flies each head just above a platter's surface, not touching it", () => {
    const hdd = buildHdd();
    const surfaces = PLATTER.levels.map((y) => y + PLATTER.thick / 2);
    hdd.headPositions().forEach((head, i) => {
      expect(head.y).toBeCloseTo(surfaces[i]!, 5);
    });
  });
});

describe("the 3D SSD", () => {
  it("is the size of an M.2 2280 board", () => {
    const size = new Box3().setFromObject(buildSsd().root, true).getSize(new Vector3());
    expect(size.x).toBeCloseTo(BOARD.l, 0);
    expect(size.z).toBeCloseTo(BOARD.w, 0);
  });
});

describe("the 3D HDD's moving parts", () => {
  it("stay inside the case walls through a whole swing", () => {
    const hdd = buildHdd();
    const inner = CASE.w / 2 - CASE.wall;
    for (let s = 0; s < 6; s += 0.1) {
      hdd.tick(s);
      hdd.root.updateMatrixWorld(true);
      hdd.root.traverse((o) => {
        if (o instanceof Mesh && (o.userData.part === "voiceCoil" || o.userData.part === "arm")) {
          const b = new Box3().setFromObject(o, true);
          expect(b.max.x, o.userData.part).toBeLessThanOrEqual(inner);
          expect(b.min.x, o.userData.part).toBeGreaterThanOrEqual(-inner);
        }
      });
    }
  });
});

describe("selecting a part", () => {
  const ids = ["platter", "arm", "head"] as const;

  it("leaves every part solid while nothing is selected", () => {
    for (const id of ids) expect(partLook(id, null, null).opacity).toBe(1);
  });

  it("keeps the selected part solid and glowing, and fades all the others", () => {
    expect(partLook("head", "head", null)).toEqual({ glow: expect.any(Number), opacity: 1 });
    expect(partLook("head", "head", null).glow).toBeGreaterThan(0);
    for (const id of ["platter", "arm"] as const) expect(partLook(id, "head", null).opacity).toBe(FADED_OPACITY);
  });

  it("brings a faded part partway back while the pointer is on it", () => {
    const hovered = partLook("arm", "head", "arm");
    expect(hovered.opacity).toBeGreaterThan(FADED_OPACITY);
    expect(hovered.opacity).toBeLessThan(1);
  });

});
