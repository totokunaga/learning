import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { FarmDay } from "./farm";

export type FarmView = {
  readonly disks: number;
  readonly days: readonly FarmDay[];
  /** How many days have played. 0 shows the cluster before day 1. */
  readonly shown: number;
};

const FLOOR = 10;
const MAX = 10_000;
/** Seconds a broken disk stays lit before its replacement goes in. */
const GLOW = 1.4;

type Grid = { cols: number; rows: number; cell: number; aisle: number };

function grid(disks: number): Grid {
  const cols = disks === 1_000 ? 40 : Math.round(Math.sqrt(disks));
  const rows = Math.ceil(disks / cols);
  const racks = Math.ceil(cols / 10);
  const cell = FLOOR / (cols + 1.5 * (racks - 1));
  return { cols, rows, cell, aisle: cell * 1.5 };
}

/** A floor of disks seen from above. Broken disks jump up and glow, orange when a copy covers them, red when data is gone. */
export function buildFarm(ctx: SceneContext): SceneHandle<FarmView> {
  const { colors } = ctx;
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(FLOOR + 0.8, 0.12, FLOOR + 0.8),
    new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.9 }),
  );
  floor.position.y = -0.06;
  ctx.scene.add(floor);

  const disks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55 }), MAX);
  ctx.scene.add(disks);

  // A light beam over each recently broken disk, so single faults stand out in a floor of 10,000.
  const BEAMS = 96;
  const beams = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false }),
    BEAMS,
  );
  for (let k = 0; k < BEAMS; k++) beams.setColorAt(k, colors.warn);
  beams.count = 0;
  ctx.scene.add(beams);

  const healthy = colors.off.clone().lerp(colors.muted, 0.35);
  const tint = { covered: colors.warn, lost: colors.bad } as const;
  const heat = new Float32Array(MAX);
  const kind = new Uint8Array(MAX);
  const lit = new Set<number>();
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  let g = grid(100);
  let count = 0;
  let shown = 0;

  const place = (i: number) => {
    const col = i % g.cols;
    const row = Math.floor(i / g.cols);
    const x = col * g.cell + Math.floor(col / 10) * g.aisle - FLOOR / 2 + g.cell / 2;
    const z = row * g.cell * 1.02 - (g.rows * g.cell * 1.02) / 2 + g.cell / 2;
    const h = Math.max(0.12, g.cell * 0.9);
    const e = heat[i]!;
    m.makeScale(g.cell * 0.78, h * (1 + e * 1.5), g.cell * 0.78);
    m.setPosition(x, (h * (1 + e * 1.5)) / 2 + e * g.cell * 2.5, z);
    disks.setMatrixAt(i, m);
    c.copy(healthy);
    if (e > 0) c.lerp(kind[i] === 2 ? tint.lost : tint.covered, Math.min(1, e * 1.6));
    disks.setColorAt(i, c);
  };

  const placeBeams = () => {
    let k = 0;
    for (const d of lit) {
      if (k >= BEAMS) break;
      const e = heat[d]!;
      const col = d % g.cols;
      const row = Math.floor(d / g.cols);
      const x = col * g.cell + Math.floor(col / 10) * g.aisle - FLOOR / 2 + g.cell / 2;
      const z = row * g.cell * 1.02 - (g.rows * g.cell * 1.02) / 2 + g.cell / 2;
      const h = 2.6 * e;
      m.makeScale(1, Math.max(0.001, h), 1);
      m.setPosition(x, h / 2 + 0.1, z);
      beams.setMatrixAt(k, m);
      beams.setColorAt(k, kind[d] === 2 ? tint.lost : tint.covered);
      k++;
    }
    beams.count = lit.size > BEAMS * 4 ? 0 : k;
    beams.instanceMatrix.needsUpdate = true;
    if (beams.instanceColor) beams.instanceColor.needsUpdate = true;
  };

  const relayout = (n: number) => {
    count = n;
    g = grid(n);
    heat.fill(0);
    lit.clear();
    disks.count = n;
    for (let i = 0; i < n; i++) place(i);
    placeBeams();
    disks.instanceMatrix.needsUpdate = true;
    disks.instanceColor!.needsUpdate = true;
  };

  const light = (day: FarmDay) => {
    for (const d of day.died) {
      heat[d] = 1;
      kind[d] = day.outcome === "lost" ? 2 : 1;
      lit.add(d);
    }
  };

  const clear = () => {
    for (const d of lit) heat[d] = 0;
    for (const d of lit) place(d);
    lit.clear();
  };

  relayout(100);

  return {
    update(view) {
      if (view.disks !== count) {
        relayout(view.disks);
        shown = 0;
      }
      if (view.shown < shown || ctx.reduced) clear();
      // Replay only the last few days if the view jumped far ahead.
      for (let i = Math.max(shown, view.shown - 20); i < view.shown; i++) light(view.days[i]!);
      shown = view.shown;
      for (const d of lit) place(d);
      placeBeams();
      disks.instanceMatrix.needsUpdate = true;
      disks.instanceColor!.needsUpdate = true;
    },
    tick(dt) {
      if (ctx.reduced || lit.size === 0) return;
      for (const d of lit) {
        heat[d] = Math.max(0, heat[d]! - dt / GLOW);
        place(d);
        if (heat[d] === 0) lit.delete(d);
      }
      placeBeams();
      disks.instanceMatrix.needsUpdate = true;
      disks.instanceColor!.needsUpdate = true;
    },
  };
}
