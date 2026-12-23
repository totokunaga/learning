import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { approach, boxFit, labelCache, tray } from "./kit";
import { L0_LIMIT, MEMTABLE_LIMIT, type Lsm, type Probe } from "./lsm";

export type LsmView = {
  readonly lsm: Lsm;
  /** The latest read. A new `id` replays the places it checked. */
  readonly read: { readonly id: number; readonly probes: readonly Probe[] } | null;
};

const SLOT = 0.44;
// Each level stacks a caption, then its key labels, cubes and tray, with room so no label touches a shape.
const Y = { mem: 4.2, l0: 2.2, l1: 0.2 } as const;
const CAPTION_LIFT = 1.0;
/** Where the memory band ends and the disk band begins, between the memtable tray and the level-0 caption. */
const MEM_FLOOR = Y.l0 + CAPTION_LIFT + 0.45;
const L0_X = (i: number) => (i - (L0_LIMIT - 1) / 2) * 2.05;
const SPAWN = new THREE.Vector3(-2.5, Y.mem + 0.2, 0);
/** Half the size of the drawing, for framing it. */
export const LSM_HALF = { w: 3.3, h: 3.05 } as const;
/** The camera looks at the middle of the drawing, from the bottom of the disk band to the top of the memory band. */
export const LSM_TARGET_Y = 2.62;
const PROBE_STEP = 0.45;
const LABEL_LIFT = new THREE.Vector3(0, 0.4, 0.1);

type Tile = {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
  readonly label: THREE.Sprite;
  readonly goal: THREE.Vector3;
  size: number;
  dying: boolean;
  /** Seconds until this tile lights up as a read's answer. */
  wait: number;
  glow: number;
};

type Flash = { k: number; color: THREE.Color; strength: number };

/** Memory on top, disk below. Versions fly into the memtable, drop into level-0 tables, and merge into level 1. */
export function buildLsm(ctx: SceneContext): SceneHandle<LsmView> {
  const { colors, scene, t } = ctx;
  const keyLabel = labelCache(ctx, 0.28);

  const fit = boxFit(ctx);
  fit.set(LSM_HALF.w, LSM_HALF.h);
  // Memory in the tinted band on top, disk in the band below.
  const band = (y0: number, y1: number, color: THREE.Color) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LSM_HALF.w * 2 - 0.2, y1 - y0), new THREE.MeshBasicMaterial({ color }));
    m.position.set(0, (y0 + y1) / 2, -0.7);
    scene.add(m);
  };
  band(MEM_FLOOR + 0.02, Y.mem + CAPTION_LIFT + 0.45, colors.panel2.clone().lerp(colors.accent2, 0.12));
  band(Y.l1 - 0.6, MEM_FLOOR - 0.02, colors.panel.clone().lerp(colors.electron, 0.06));

  const caption = (text: string, y: number, color: THREE.Color) => {
    const s = ctx.label(text, { size: 0.27, color: colors.bg, background: color });
    // In the same plane as the cubes, so the camera's downward tilt does not push a caption into the tray above.
    s.position.set(0, y, 0);
    scene.add(s);
  };
  caption(t({ en: "memtable, in memory", ja: "memtable（メモリ）" }), Y.mem + CAPTION_LIFT, colors.accent2);
  caption(t({ en: "level 0 on disk: one table per flush", ja: "レベル0（ディスク）：書き出し1回で表1つ" }), Y.l0 + CAPTION_LIFT, colors.electron);
  caption(t({ en: "level 1 on disk: merged by compaction", ja: "レベル1（ディスク）：コンパクションで統合" }), Y.l1 + CAPTION_LIFT, colors.good);

  const memTray = tray(MEMTABLE_LIMIT * SLOT + 0.25, 0.8, colors.accent2);
  memTray.position.set(0, Y.mem - 0.25, 0);
  const l0Trays = Array.from({ length: L0_LIMIT }, (_, i) => {
    const m = tray(MEMTABLE_LIMIT * SLOT + 0.15, 0.8, colors.electron);
    m.position.set(L0_X(i), Y.l0 - 0.25, 0);
    return m;
  });
  const l1Tray = tray(1, 0.8, colors.good);
  l1Tray.position.set(0, Y.l1 - 0.25, 0);
  scene.add(memTray, ...l0Trays, l1Tray);
  const base = new Map<THREE.Mesh, THREE.Color>([[memTray, colors.accent2], ...l0Trays.map((m) => [m, colors.electron] as const), [l1Tray, colors.good]]);

  const app = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), new THREE.MeshStandardMaterial({ color: colors.accent, roughness: 0.5 }));
  app.position.copy(SPAWN);
  const appLabel = ctx.label(t({ en: "app", ja: "アプリ" }), { size: 0.27, color: colors.text });
  appLabel.position.copy(SPAWN).add(new THREE.Vector3(0, -0.5, 0));
  scene.add(app, appLabel);

  const cube = new THREE.BoxGeometry(0.37, 0.37, 0.37);
  const tiles = new Map<number, Tile>();
  const flashes = new Map<THREE.Mesh, Flash>();
  let lsm: Lsm | null = null;
  let readId = -1;
  let pending: { at: number; mesh: THREE.Mesh; skipped: boolean }[] = [];
  let clock = 0;

  const place = (state: Lsm) => {
    const goals = new Map<number, { pos: THREE.Vector3; key: number; value: number | null }>();
    const row = (n: number, gap: number) => (i: number) => (i - (n - 1) / 2) * gap;
    const memX = row(MEMTABLE_LIMIT, SLOT);
    state.memtable.forEach((v, i) => goals.set(v.seq, { pos: new THREE.Vector3(memX(i), Y.mem, 0), key: v.key, value: v.value }));
    state.l0.forEach((table, ti) =>
      table.entries.forEach((v, i) => goals.set(v.seq, { pos: new THREE.Vector3(L0_X(ti) + memX(i), Y.l0, 0), key: v.key, value: v.value })),
    );
    const l1 = state.l1?.entries ?? [];
    const l1X = row(l1.length, SLOT + 0.04);
    l1.forEach((v, i) => goals.set(v.seq, { pos: new THREE.Vector3(l1X(i), Y.l1, 0), key: v.key, value: v.value }));

    for (const [seq, tile] of tiles) if (!goals.has(seq)) tile.dying = true;
    for (const [seq, g] of goals) {
      let tile = tiles.get(seq);
      if (!tile) {
        const material = new THREE.MeshStandardMaterial({ color: (g.value === null ? colors.bad : colors.warn).clone(), roughness: 0.45 });
        const mesh = new THREE.Mesh(cube, material);
        mesh.position.copy(ctx.reduced ? g.pos : SPAWN);
        // A delete writes a tombstone, drawn as a red cube with a cross.
        const label = keyLabel(g.value === null ? `${g.key}✕` : String(g.key));
        scene.add(mesh, label);
        tile = { mesh, material, label, goal: new THREE.Vector3(), size: ctx.reduced ? 1 : 0.3, dying: false, wait: 0, glow: 0 };
        tiles.set(seq, tile);
      }
      tile.goal.copy(g.pos);
    }
    l0Trays.forEach((m, i) => (m.visible = i < state.l0.length));
    l1Tray.visible = l1.length > 0;
    l1Tray.scale.x = Math.max(1, l1.length * (SLOT + 0.04) + 0.2);
  };

  const trayOf = (where: Probe["where"]): THREE.Mesh | null => {
    if (where === "memtable") return memTray;
    const i = lsm?.l0.findIndex((table) => table.id === where) ?? -1;
    if (i >= 0) return l0Trays[i] ?? null;
    return lsm?.l1?.id === where ? l1Tray : null;
  };

  const light = (mesh: THREE.Mesh, skipped: boolean) =>
    flashes.set(mesh, { k: 1, color: skipped ? colors.muted : colors.text, strength: skipped ? 0.35 : 0.75 });

  return {
    update(view) {
      if (view.lsm !== lsm) {
        lsm = view.lsm;
        place(lsm);
      }
      if (!view.read || view.read.id === readId) return;
      readId = view.read.id;
      clock = 0;
      for (const [mesh] of flashes) (mesh.material as THREE.MeshStandardMaterial).color.copy(base.get(mesh)!);
      flashes.clear();
      for (const tile of tiles.values()) tile.glow = tile.wait = 0;
      pending = view.read.probes.flatMap((p, i) => {
        const mesh = trayOf(p.where);
        return mesh ? [{ at: i * PROBE_STEP, mesh, skipped: p.skipped }] : [];
      });
      const found = view.read.probes.find((p) => p.found)?.found;
      const tile = found ? tiles.get(found.seq) : undefined;
      if (tile) {
        tile.wait = ctx.reduced ? 0 : (pending.length - 1) * PROBE_STEP + 0.2;
        tile.glow = ctx.reduced ? 1 : 0;
      }
      if (ctx.reduced) {
        for (const p of pending) light(p.mesh, p.skipped);
        pending = [];
      }
    },
    tick(dt) {
      fit.tick(dt);
      clock += dt;
      while (pending.length && pending[0]!.at <= clock) {
        const p = pending.shift()!;
        light(p.mesh, p.skipped);
      }
      for (const [mesh, f] of flashes) {
        if (!ctx.reduced) f.k = Math.max(0, f.k - dt * 0.9);
        (mesh.material as THREE.MeshStandardMaterial).color.copy(base.get(mesh)!).lerp(f.color, f.k * f.strength);
        if (f.k === 0) flashes.delete(mesh);
      }
      for (const [seq, tile] of tiles) {
        approach(tile.mesh.position, tile.goal, dt, ctx.reduced, 5);
        const goal = tile.dying ? 0 : 1;
        tile.size = ctx.reduced ? goal : tile.size + (goal - tile.size) * Math.min(1, dt * 6);
        tile.mesh.scale.setScalar(Math.max(0.001, tile.size));
        tile.label.position.copy(tile.mesh.position).add(LABEL_LIFT);
        tile.label.visible = tile.size > 0.5;
        if (tile.wait > 0) {
          tile.wait -= dt;
          if (tile.wait <= 0) tile.glow = 1;
        } else if (!ctx.reduced) tile.glow = Math.max(0, tile.glow - dt * 0.35);
        tile.material.emissive.copy(colors.good).multiplyScalar(tile.glow * 0.9);
        if (tile.dying && tile.size < 0.02) {
          scene.remove(tile.mesh, tile.label);
          tile.material.dispose();
          tiles.delete(seq);
        }
      }
    },
  };
}
