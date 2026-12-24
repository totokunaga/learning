import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { approach, boxFit, labelCache } from "../storage/kit";
import { hex, isText, type Byte, type FieldName, type FormatId, type Role } from "./formats";

export type BytesView = {
  readonly format: FormatId;
  readonly bytes: readonly Byte[];
  /** Lift this field's bytes and dim the rest. */
  readonly field: FieldName | null;
  readonly picked: number | null;
};

const CELL = 0.5;
const ROW = 0.56;
const SIZE = 0.44;
/** The longest encoding of the book's record, JSON at 81 bytes. The camera frames this many so it never jumps. */
const MOST = 81;

export const roleColor = (colors: SceneContext["colors"]): Record<Role, THREE.Color> => ({
  name: colors.accent2,
  tag: colors.electron,
  length: colors.warn,
  value: colors.good,
  structure: colors.muted,
});

type Cell = { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial; label: THREE.Sprite | null; text: string; goal: THREE.Vector3; size: number; color: THREE.Color };

/** One cube per byte, read left to right and top to bottom like a hex dump. Text bytes show their letter. */
export function buildBytes(ctx: SceneContext): SceneHandle<BytesView> {
  const { colors, scene } = ctx;
  const ink = labelCache(ctx, 0.22, undefined, colors.bg);
  const palette = roleColor(colors);
  const cube = new THREE.BoxGeometry(SIZE, SIZE, SIZE);
  const fit = boxFit(ctx, 1.06);
  const cells: Cell[] = [];
  let view: BytesView | null = null;
  let cols = 0;

  const layout = () => {
    if (!view) return;
    const rows = Math.ceil(MOST / cols);
    fit.set((cols * CELL) / 2 + 0.1, (rows * ROW) / 2 + 0.1);
    view.bytes.forEach((b, i) => {
      const cell = cells[i]!;
      const lift = view!.field !== null && b.field === view!.field ? 0.35 : 0;
      cell.goal.set((i % cols - (cols - 1) / 2) * CELL, ((rows - 1) / 2 - Math.floor(i / cols)) * ROW, lift);
    });
  };

  const show = (next: BytesView) => {
    view = next;
    while (cells.length < next.bytes.length) {
      const material = new THREE.MeshStandardMaterial({ color: colors.muted.clone(), roughness: 0.5 });
      const mesh = new THREE.Mesh(cube, material);
      mesh.userData.pick = `b:${cells.length}`;
      mesh.scale.setScalar(0.001);
      scene.add(mesh);
      cells.push({ mesh, material, label: null, text: "", goal: new THREE.Vector3(), size: 0, color: colors.muted.clone() });
    }
    cells.forEach((cell, i) => {
      const b = next.bytes[i];
      cell.mesh.visible = true;
      if (!b) {
        cell.size = Math.min(cell.size, 1);
        cell.mesh.userData.pick = undefined;
        if (cell.label) cell.label.visible = false;
        return;
      }
      cell.mesh.userData.pick = `b:${i}`;
      const text = isText(next.format, b) ? String.fromCharCode(b.value) : hex(b.value);
      if (text !== cell.text) {
        if (cell.label) scene.remove(cell.label);
        cell.label = ink(text);
        cell.text = text;
        scene.add(cell.label);
      }
      const dim = next.field !== null && b.field !== next.field;
      cell.color.copy(palette[b.role]).lerp(colors.panel2, dim ? 0.7 : 0);
    });
    if (cols) layout();
  };

  return {
    update(next) {
      show(next);
    },
    tick(dt) {
      const want = ctx.camera.aspect >= 1.4 ? 16 : 9;
      if (want !== cols) {
        cols = want;
        layout();
      }
      fit.tick(dt);
      const n = view?.bytes.length ?? 0;
      cells.forEach((cell, i) => {
        const alive = i < n;
        const picked = view?.picked === i;
        const goal = alive ? (picked ? 1.2 : 1) : 0;
        cell.size = ctx.reduced ? goal : cell.size + (goal - cell.size) * Math.min(1, dt * 8);
        cell.mesh.scale.setScalar(Math.max(0.001, cell.size));
        cell.mesh.visible = cell.size > 0.01;
        approach(cell.mesh.position, cell.goal, dt, ctx.reduced, 8);
        if (ctx.reduced) cell.material.color.copy(cell.color);
        else cell.material.color.lerp(cell.color, Math.min(1, dt * 8));
        cell.material.emissive.copy(colors.text).multiplyScalar(picked ? 0.25 : 0);
        if (cell.label) {
          cell.label.visible = alive && cell.size > 0.5;
          cell.label.position.copy(cell.mesh.position).add(new THREE.Vector3(0, 0, SIZE / 2 + 0.02));
        }
      });
    },
  };
}
