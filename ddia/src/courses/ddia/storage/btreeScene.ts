import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { PAGE_KEYS, levels, type BTree } from "./btree";
import { approach, boxFit, labelCache, tray } from "./kit";

export type BTreeAction = {
  readonly id: number;
  /** Pages visited from the root down. */
  readonly path: readonly number[];
  /** Pages rewritten on disk. Empty for a lookup. */
  readonly written: readonly number[];
  readonly key: number;
};

export type BTreeView = { readonly tree: BTree; readonly action: BTreeAction | null };

const SLOT = 0.44;
const PAGE_W = PAGE_KEYS * SLOT + 0.14;
const PAGE_GAP = 0.22;
const TOP = 3.3;
const LEVEL_H = 1.4;
/** The camera looks at this height, the middle of a three-level tree. */
export const BTREE_TARGET_Y = 2.0;
const STEP = 0.4;

type Page = { readonly mesh: THREE.Mesh; readonly material: THREE.MeshStandardMaterial; readonly goal: THREE.Vector3; size: number; dying: boolean };
type Tile = { readonly mesh: THREE.Mesh; readonly material: THREE.MeshStandardMaterial; readonly label: THREE.Sprite; readonly goal: THREE.Vector3; glow: number };

/** Pages drawn as trays, root on top. Each key is one cube that lives in exactly one page. */
export function buildBTree(ctx: SceneContext): SceneHandle<BTreeView> {
  const { colors, scene } = ctx;
  const keyLabel = labelCache(ctx, 0.26);
  const cube = new THREE.BoxGeometry(0.38, 0.38, 0.38);
  const fit = boxFit(ctx);
  const pages = new Map<number, Page>();
  const tiles = new Map<number, Tile>();
  const flashes = new Map<number, { k: number; color: THREE.Color }>();
  let tree: BTree | null = null;
  let actionId = -1;
  let pending: { at: number; page: number; color: THREE.Color }[] = [];
  let clock = 0;
  let links: { parent: number; slot: number; keys: number; child: number }[] = [];

  const lineGeo = new THREE.BufferGeometry();
  const lineMax = 64;
  lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lineMax * 6), 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: colors.muted }));
  scene.add(lines);

  const place = (next: BTree) => {
    const rows = levels(next);
    const goals = new Map<number, THREE.Vector3>();
    // Leaves sit side by side. Each parent sits over the middle of its children.
    const leaves = rows.at(-1)!;
    const span = leaves.length * PAGE_W + (leaves.length - 1) * PAGE_GAP;
    // Zoom out as the tree widens, so a small tree is drawn large.
    fit.set(Math.max(2.4, span / 2 + 0.2), 2.0);
    leaves.forEach((p, i) => goals.set(p.id, new THREE.Vector3(-span / 2 + PAGE_W / 2 + i * (PAGE_W + PAGE_GAP), TOP - (rows.length - 1) * LEVEL_H, 0)));
    for (let level = rows.length - 2; level >= 0; level--)
      for (const p of rows[level]!) {
        const xs = p.children.map((c) => goals.get(c)!.x);
        goals.set(p.id, new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, TOP - level * LEVEL_H, 0));
      }

    for (const [id, page] of pages) if (!goals.has(id)) page.dying = true;
    for (const [id, pos] of goals) {
      let page = pages.get(id);
      if (!page) {
        const mesh = tray(PAGE_W, 0.6, colors.line);
        const material = mesh.material as THREE.MeshStandardMaterial;
        mesh.position.copy(pos).add(new THREE.Vector3(0, -0.22, 0));
        scene.add(mesh);
        page = { mesh, material, goal: new THREE.Vector3(), size: ctx.reduced ? 1 : 0.2, dying: false };
        pages.set(id, page);
      }
      page.dying = false;
      page.goal.copy(pos).add(new THREE.Vector3(0, -0.22, 0));
    }

    const keyGoals = new Map<number, THREE.Vector3>();
    links = [];
    for (const row of rows)
      for (const p of row) {
        const at = goals.get(p.id)!;
        p.keys.forEach((k, i) => keyGoals.set(k, new THREE.Vector3(at.x + (i - (p.keys.length - 1) / 2) * SLOT, at.y, 0)));
        p.children.forEach((c, slot) => links.push({ parent: p.id, slot, keys: p.keys.length, child: c }));
      }
    for (const [key, tile] of tiles)
      if (!keyGoals.has(key)) {
        scene.remove(tile.mesh, tile.label);
        tile.material.dispose();
        tiles.delete(key);
      }
    for (const [key, pos] of keyGoals) {
      let tile = tiles.get(key);
      if (!tile) {
        const material = new THREE.MeshStandardMaterial({ color: colors.warn.clone(), roughness: 0.45 });
        const mesh = new THREE.Mesh(cube, material);
        mesh.position.copy(pos).add(new THREE.Vector3(0, ctx.reduced ? 0 : 1.2, 0));
        const label = keyLabel(String(key));
        scene.add(mesh, label);
        tile = { mesh, material, label, goal: new THREE.Vector3(), glow: 0 };
        tiles.set(key, tile);
      }
      tile.goal.copy(pos);
    }
  };

  const drawLines = () => {
    const pos = lineGeo.getAttribute("position") as THREE.BufferAttribute;
    let n = 0;
    for (const { parent, slot, keys, child } of links.slice(0, lineMax)) {
      const a = pages.get(parent)?.mesh.position;
      const b = pages.get(child)?.mesh.position;
      if (!a || !b) continue;
      // A parent with k keys has k + 1 children. Child i hangs from the gap before key i.
      const x = a.x + (slot - keys / 2) * SLOT;
      pos.setXYZ(n++, x, a.y - 0.05, 0);
      pos.setXYZ(n++, b.x, b.y + 0.05, 0);
    }
    lineGeo.setDrawRange(0, n);
    pos.needsUpdate = true;
  };

  return {
    update(view) {
      if (view.tree !== tree) {
        tree = view.tree;
        place(tree);
      }
      const a = view.action;
      if (!a || a.id === actionId) return;
      actionId = a.id;
      clock = 0;
      flashes.clear();
      for (const tile of tiles.values()) tile.glow = 0;
      // First the path down, page by page. Then every page the insert rewrote.
      pending = [
        ...a.path.map((page, i) => ({ at: i * STEP, page, color: colors.accent })),
        ...a.written.map((page) => ({ at: a.path.length * STEP + 0.1, page, color: colors.bad })),
      ];
      const tile = tiles.get(a.key);
      if (tile) tile.glow = ctx.reduced ? 1 : -(a.path.length * STEP);
      if (ctx.reduced) {
        for (const p of pending) flashes.set(p.page, { k: 1, color: p.color });
        pending = [];
      }
    },
    tick(dt) {
      fit.tick(dt);
      clock += dt;
      while (pending.length && pending[0]!.at <= clock) {
        const p = pending.shift()!;
        flashes.set(p.page, { k: 1, color: p.color });
      }
      for (const [id, page] of pages) {
        approach(page.mesh.position, page.goal, dt, ctx.reduced, 5);
        const goal = page.dying ? 0 : 1;
        page.size = ctx.reduced ? goal : page.size + (goal - page.size) * Math.min(1, dt * 6);
        page.mesh.scale.set(Math.max(0.001, page.size), 1, 1);
        const f = flashes.get(id);
        page.material.color.copy(colors.line);
        if (f) {
          page.material.color.lerp(f.color, f.k * 0.85);
          if (!ctx.reduced) f.k = Math.max(0, f.k - dt * 0.7);
          if (f.k === 0) flashes.delete(id);
        }
        if (page.dying && page.size < 0.02) {
          scene.remove(page.mesh);
          page.material.dispose();
          pages.delete(id);
        }
      }
      for (const tile of tiles.values()) {
        approach(tile.mesh.position, tile.goal, dt, ctx.reduced, 5);
        tile.label.position.copy(tile.mesh.position).add(new THREE.Vector3(0, 0.4, 0.1));
        if (tile.glow < 0) {
          tile.glow += dt;
          if (tile.glow >= 0) tile.glow = 1;
        } else if (!ctx.reduced) tile.glow = Math.max(0, tile.glow - dt * 0.35);
        tile.material.emissive.copy(colors.good).multiplyScalar(Math.max(0, tile.glow) * 0.9);
      }
      drawLines();
    },
  };
}
