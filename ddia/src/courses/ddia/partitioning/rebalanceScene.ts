import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { KEYS, KEYS_PER_PARTITION, MAX_NODES, PARTITIONS, placement, type Cluster } from "./rebalance";
import { hop, onTop } from "./sceneKit";

export type RebalanceSceneState = {
  readonly cluster: Cluster;
  /** Keys whose node changed in the last resize. */
  readonly moved: readonly boolean[];
};

export const NODE_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

/** Three slots at the back, three at the front. Nodes fill them in order. */
const SLOTS = [
  [-2.5, -1.5],
  [0, -1.5],
  [2.5, -1.5],
  [-2.5, 1.5],
  [0, 1.5],
  [2.5, 1.5],
] as const;
const BASE = { w: 2.1, h: 0.25, d: 0.9 };
const CUBE = 0.27;
const STEP = 0.34;
const TRAY_H = 0.06;
const LAYER = 0.4;
const FLIGHT_S = 0.9;
const STAGGER_S = 0.025;

type Flyer = { from: THREE.Vector3; to: THREE.Vector3; at: THREE.Vector3; t: number; delay: number };

const flyer = (): Flyer => ({ from: new THREE.Vector3(), to: new THREE.Vector3(), at: new THREE.Vector3(), t: 1, delay: 0 });

export function buildRebalanceScene(ctx: SceneContext): SceneHandle<RebalanceSceneState> {
  const { scene, colors } = ctx;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.scale.set(1, 0.82, 1);
  floor.position.y = -0.01;
  scene.add(floor);

  const baseGeo = new THREE.BoxGeometry(BASE.w, BASE.h, BASE.d);
  const edgeGeo = new THREE.EdgesGeometry(baseGeo);
  const nodes = SLOTS.map(([x, z], n) => {
    const material = new THREE.MeshStandardMaterial({ color: colors.panel2, roughness: 0.7, transparent: true });
    const base = new THREE.Mesh(baseGeo, material);
    base.position.set(x, BASE.h / 2, z);
    const edgeMat = new THREE.LineBasicMaterial({ color: colors.muted, transparent: true });
    base.add(new THREE.LineSegments(edgeGeo, edgeMat));
    scene.add(base);
    const label = onTop(
      ctx.label(ctx.t({ en: `Node ${NODE_LETTERS[n]}`, ja: `ノード${NODE_LETTERS[n]}` }), { size: 0.26, background: colors.panel2 }),
    );
    label.position.set(x, 0.05, z + BASE.d / 2 + 0.3);
    scene.add(label);
    return { material, edgeMat, label };
  });

  const trayGeo = new THREE.BoxGeometry(STEP * KEYS_PER_PARTITION + 0.08, TRAY_H, CUBE + 0.12);
  const trays = Array.from({ length: PARTITIONS }, (_, p) => {
    const material = new THREE.MeshStandardMaterial({ color: colors.muted, roughness: 0.6 });
    const mesh = new THREE.Mesh(trayGeo, material);
    const label = ctx.label(`P${p}`, { size: 0.2, background: colors.panel, bold: true });
    scene.add(mesh, label);
    return { mesh, material, label, fly: flyer() };
  });

  const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), new THREE.MeshStandardMaterial({ roughness: 0.5 }), KEYS.length);
  cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cubes.frustumCulled = false;
  scene.add(cubes);
  const keyFly = KEYS.map(flyer);

  let state: RebalanceSceneState | null = null;
  const matrix = new THREE.Matrix4();
  /** Hops between nodes rise with the distance. A layer that only drops within its node slides straight down. */
  const lift = (f: Flyer) => Math.hypot(f.to.x - f.from.x, f.to.z - f.from.z) * 0.3;

  /** Sends `f` toward `to`. `order` staggers the starts so a crowd of single keys reads as a stream. */
  const aim = (f: Flyer, to: THREE.Vector3, first: boolean, order: number) => {
    if (first || ctx.reduced) {
      f.at.copy(to);
      f.to.copy(to);
      f.t = 1;
      return false;
    }
    if (f.to.equals(to)) return false;
    f.from.copy(f.at);
    f.to.copy(to);
    f.t = 0;
    f.delay = order * STAGGER_S;
    return true;
  };

  const draw = () => {
    keyFly.forEach((f, i) => cubes.setMatrixAt(i, matrix.makeTranslation(f.at)));
    cubes.instanceMatrix.needsUpdate = true;
    for (const tray of trays) {
      tray.mesh.position.copy(tray.fly.at);
      tray.label.position.set(tray.fly.at.x - (STEP * KEYS_PER_PARTITION) / 2 - 0.32, tray.fly.at.y + 0.04, tray.fly.at.z + 0.05);
    }
  };

  const target = new THREE.Vector3();

  return {
    update(next) {
      const first = state === null;
      const { cluster } = next;
      const nodeOf = placement(cluster);
      const fixed = cluster.strategy === "fixed";
      let order = 0;

      // Each node stacks its keys in layers of 5: one partition per layer, or the next 5 keys under hash mod N.
      const layerOf: number[] = [];
      const columnOf: number[] = [];
      if (cluster.strategy === "fixed") {
        const rank = cluster.owner.map((n, p) => cluster.owner.slice(0, p).filter((m) => m === n).length);
        KEYS.forEach((k, i) => {
          layerOf[i] = rank[k.partition]!;
          columnOf[i] = KEYS.slice(0, i).filter((o) => o.partition === k.partition).length;
        });
        trays.forEach((tray, p) => {
          const [x, z] = SLOTS[cluster.owner[p]!]!;
          tray.mesh.visible = tray.label.visible = true;
          // A partition moves as one piece, so its tray and its keys all start at once.
          aim(tray.fly, target.set(x, BASE.h + TRAY_H / 2 + rank[p]! * LAYER, z), first, 0);
          const movedHere = KEYS.some((k, i) => k.partition === p && next.moved[i]);
          tray.material.color.copy(movedHere ? colors.warn : colors.muted);
        });
      } else {
        const seen = Array.from({ length: MAX_NODES }, () => 0);
        nodeOf.forEach((n, i) => {
          const r = seen[n]!++;
          layerOf[i] = Math.floor(r / KEYS_PER_PARTITION);
          columnOf[i] = r % KEYS_PER_PARTITION;
        });
        for (const tray of trays) tray.mesh.visible = tray.label.visible = false;
      }

      KEYS.forEach((_, i) => {
        const [x, z] = SLOTS[nodeOf[i]!]!;
        const y = BASE.h + (fixed ? TRAY_H : 0) + CUBE / 2 + layerOf[i]! * LAYER;
        if (aim(keyFly[i]!, target.set(x + (columnOf[i]! - (KEYS_PER_PARTITION - 1) / 2) * STEP, y, z), first, fixed ? 0 : order)) order++;
        cubes.setColorAt(i, next.moved[i] ? colors.warn : colors.accent);
      });
      cubes.instanceColor!.needsUpdate = true;

      nodes.forEach((node, n) => {
        const on = n < cluster.nodes;
        node.material.opacity = on ? 1 : 0.18;
        node.edgeMat.opacity = on ? 1 : 0.35;
        node.label.material.opacity = on ? 1 : 0.35;
      });

      state = next;
      draw();
    },
    tick(dt) {
      if (!state) return;
      const advance = (f: Flyer) => {
        if (f.t >= 1) return;
        if (f.delay > 0) {
          f.delay -= dt;
          return;
        }
        f.t = Math.min(1, f.t + dt / FLIGHT_S);
        hop(f.from, f.to, f.t, lift(f), f.at);
      };
      keyFly.forEach(advance);
      for (const tray of trays) advance(tray.fly);
      draw();
    },
  };
}
