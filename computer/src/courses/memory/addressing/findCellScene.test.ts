import { describe, expect, it } from "vitest";
import { Box3, Mesh, MeshStandardMaterial, Raycaster, Vector3, type Object3D } from "three";
import { PALETTE_VARS, isShown, nearestHit, paletteFrom, type Clock } from "../../../components/sceneModel";
import { buildFindCell, type FindCellLabel } from "./findCellScene";
import { BANKS, COLS, READ_STEPS, ROWS, joinAddress, readCell, storedBit, type ReadStep } from "./logic";

/** Every theme color different, so a test can tell a charged slot from an empty one. */
const VARS = Object.values(PALETTE_VARS);
const palette = paletteFrom((v) => {
  const i = VARS.indexOf(v as (typeof VARS)[number]);
  return [(i * 53) % 256, (i * 97 + 40) % 256, (i * 31 + 90) % 256];
});
const STILL: Clock = { t: 0, dt: 1 / 60, still: true };
const ADDRESS = joinAddress({ bank: 1, row: 2, col: 3 });

/** Builds the scene and shows `address` at the end of `step`, as reduced motion would. */
function at(address: number, step: ReadStep) {
  const scene = buildFindCell(palette);
  scene.update({ address, step: READ_STEPS.indexOf(step) }, STILL);
  scene.root.updateWorldMatrix(true, true);
  return scene;
}

const part = (root: Object3D, name: string) => root.getObjectByName(name)!;
const center = (o: Object3D) => new Box3().setFromObject(o).getCenter(new Vector3());
const color = (o: Object3D) => ((o as Mesh).material as MeshStandardMaterial).color.getHexString();
const opacity = (o: Object3D) => ((o as Mesh).material as MeshStandardMaterial).opacity;
const cellsOf = (root: Object3D, bank: number) => part(root, `bank-${bank}`).getObjectByName("cells")!.children;
/** The glass of the cell at an address. */
const cellAt = (root: Object3D, bank: number, row: number, col: number) =>
  cellsOf(root, bank).find((c) => c.name !== "charge" && c.userData.address === joinAddress({ bank, row, col }))!;
const shownLabels = (scene: ReturnType<typeof buildFindCell>) =>
  (Object.keys(scene.anchors) as FindCellLabel[]).filter((id) => isShown(scene.anchors[id].at)).sort();

describe("finding a cell in the toy chip", () => {
  it("has two banks of 8 rows of 8 cells, and every cell that stores a 1 holds charge", () => {
    const { root } = at(ADDRESS, "pick");
    for (let bank = 0; bank < BANKS; bank++) {
      const cells = cellsOf(root, bank);
      expect(cells.filter((c) => c.name !== "charge")).toHaveLength(ROWS * COLS);
      for (let row = 0; row < ROWS; row++)
        for (let col = 0; col < COLS; col++) {
          const charge = cells.find((c) => c.name === "charge" && c.userData.address === joinAddress({ bank, row, col }));
          expect(charge !== undefined).toBe(storedBit({ bank, row, col }) === 1);
        }
    }
  });

  it("turns a tap on a cell into that cell's address, and a tap between the banks into nothing", () => {
    const { root, pick } = at(ADDRESS, "pick");
    const tap = (p: Vector3) => {
      const hit = nearestHit(root, new Raycaster(new Vector3(p.x, 20, p.z), new Vector3(0, -1, 0)));
      return hit ? pick!(hit) : null;
    };
    for (const [bank, row, col] of [
      [0, 0, 0],
      [0, 7, 5],
      [1, 2, 3],
      [1, 6, 7],
    ] as const)
      expect(tap(center(cellAt(root, bank, row, col)))).toBe(`${joinAddress({ bank, row, col })}`);
    expect(tap(new Vector3(0, 0, 0))).toBe(null);
  });

  it("before a read, marks only the chosen cell", () => {
    const { root } = at(ADDRESS, "pick");
    for (const name of ["decoder-slot", "word-line", "copies", "buffer-bits", "selected-slot", "column-select", "bit-out"])
      expect(isShown(part(root, name)), name).toBe(false);
    const mark = center(part(root, "target"));
    const cell = center(cellAt(root, 1, 2, 3));
    expect(mark.x).toBeCloseTo(cell.x, 6);
    expect(mark.z).toBeCloseTo(cell.z, 6);
  });

  it("fades the other bank once the bank bit picks this one", () => {
    const { root } = at(ADDRESS, "bank");
    expect(opacity(cellAt(root, 0, 2, 3))).toBeLessThan(opacity(cellAt(root, 1, 2, 3)) / 2);
    const back = at(joinAddress({ bank: 0, row: 2, col: 3 }), "bank");
    expect(opacity(cellAt(back.root, 1, 2, 3))).toBeLessThan(opacity(cellAt(back.root, 0, 2, 3)) / 2);
  });

  it("lights the chosen row's word line across the whole bank, from the decoder slot of that row", () => {
    const { root } = at(ADDRESS, "row");
    const line = new Box3().setFromObject(part(root, "word-line"));
    const first = center(cellAt(root, 1, 2, 0));
    const last = center(cellAt(root, 1, 2, COLS - 1));
    expect(line.min.x).toBeLessThan(first.x);
    expect(line.max.x).toBeGreaterThan(last.x);
    expect(line.min.x).toBeGreaterThan(center(cellAt(root, 0, 2, COLS - 1)).x);
    expect(center(part(root, "word-line")).z).toBeCloseTo(first.z, 6);
    expect(center(part(root, "decoder-slot")).z).toBeCloseTo(first.z, 6);
  });

  it("copies the whole row into the row buffer, a charged slot for each 1 and an empty one for each 0", () => {
    const { root } = at(ADDRESS, "copy");
    const { rowBuffer } = readCell(ADDRESS);
    const slots = part(root, "buffer-bits").children;
    expect(isShown(part(root, "buffer-bits"))).toBe(true);
    const one = palette.electron.getHexString();
    const zero = palette.off.getHexString();
    slots.forEach((slot, col) => {
      expect(color(slot)).toBe(rowBuffer[col] ? one : zero);
      expect(center(slot).x).toBeCloseTo(center(cellAt(root, 1, 2, col)).x, 6);
    });
    expect(rowBuffer.some((b) => b === 1) && rowBuffer.some((b) => b === 0)).toBe(true);
  });

  it("moves charge down the bit lines from the row toward the row buffer while it copies", () => {
    const scene = buildFindCell(palette);
    const state = { address: ADDRESS, step: READ_STEPS.indexOf("copy") };
    scene.update(state, { t: 1, dt: 1 / 60, still: false });
    const copies = part(scene.root, "copies");
    const before = copies.children.map((c) => c.position.z);
    expect(scene.update(state, { t: 1.2, dt: 0.2, still: false })).toBe(true);
    expect(isShown(copies)).toBe(true);
    copies.children.forEach((c, i) => expect(c.position.z).toBeGreaterThan(before[i]!));
    scene.update(state, { t: 2, dt: 0.1, still: false });
    expect(isShown(copies)).toBe(false);
    expect(isShown(part(scene.root, "buffer-bits"))).toBe(true);
  });

  it("keeps only the chosen column's bit bright when the column bits pick it, and sends that bit out", () => {
    const { root, anchors } = at(ADDRESS, "done");
    const slots = part(root, "buffer-bits").children;
    slots.forEach((slot, col) => (col === 3 ? expect(opacity(slot)).toBe(1) : expect(opacity(slot)).toBeLessThan(0.5)));
    const out = part(root, "bit-out");
    expect(isShown(out)).toBe(true);
    expect(center(out).x).toBeCloseTo(center(cellAt(root, 1, 2, 3)).x, 6);
    expect(center(part(root, "column-select")).x).toBeCloseTo(center(cellAt(root, 1, 2, 3)).x, 6);
    const disc = out.children.find((c) => c instanceof Mesh && c.geometry.type === "CylinderGeometry")!;
    expect(color(disc)).toBe((readCell(ADDRESS).bit ? palette.electron : palette.off).getHexString());
    expect(isShown(anchors.outLeft.at)).toBe(true);
    expect(isShown(anchors.outRight.at)).toBe(false);
  });

  it("labels the reading bank's decoder, row, and row buffer on that bank", () => {
    for (const bank of [0, 1]) {
      const scene = at(joinAddress({ bank, row: 5, col: 1 }), "pick");
      const span = new Box3().setFromObject(part(scene.root, `bank-${bank}`));
      for (const id of ["decoder", "row", "buffer"] as const) {
        const p = scene.anchors[id].at.getWorldPosition(new Vector3());
        expect(p.x, `${id} on bank ${bank}`).toBeGreaterThan(span.min.x);
        expect(p.x, `${id} on bank ${bank}`).toBeLessThan(span.max.x);
      }
      expect(scene.anchors.row.at.getWorldPosition(new Vector3()).z).toBeCloseTo(center(cellAt(scene.root, bank, 5, 0)).z, 6);
      expect(shownLabels(scene)).toEqual(["bank0", "bank1", "buffer", "col", "decoder", "row"]);
    }
  });

  it("asks for frames only while a step still moves, and none under reduced motion", () => {
    const scene = buildFindCell(palette);
    const row = { address: ADDRESS, step: READ_STEPS.indexOf("row") };
    expect(scene.update(row, { t: 1, dt: 1 / 60, still: false })).toBe(true);
    expect(scene.update(row, { t: 3, dt: 0.1, still: false })).toBe(true);
    let moving = true;
    for (let t = 3.1; t < 6 && moving; t += 0.1) moving = scene.update(row, { t, dt: 0.1, still: false });
    expect(moving).toBe(false);
    expect(scene.update({ address: ADDRESS, step: READ_STEPS.indexOf("done") }, STILL)).toBe(false);
  });
});
