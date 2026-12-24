import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { NODES, WRITES, type Write } from "./placement";
import { hop, onTop, swappableLabel } from "./sceneKit";

export type PlacementSceneState = {
  readonly writes: readonly Write[];
  readonly sent: number;
  /** The keys or hashes each node's one partition owns. */
  readonly ranges: readonly Bi[];
  readonly hot: readonly boolean[];
  /** Nodes that hold writes the range read wants. */
  readonly visited: readonly boolean[];
};

const NODE_X = [-2.7, -0.9, 0.9, 2.7] as const;
const LETTERS = ["A", "B", "C", "D"] as const;
const BASE = { w: 1.4, h: 0.3, d: 1.2 };
const CUBE = 0.3;
const GAP = 0.36;
const PER_LAYER = 6;
const FLIGHT_S = 0.7;
const CLIENT = new THREE.Vector3(0, 0.25, 2.9);
const LAUNCH = new THREE.Vector3(0, 0.6, 2.9);

/** Where write i sits in its node's stack: three across, two deep, then the next layer up. */
function slot(writes: readonly Write[], i: number, out: THREE.Vector3) {
  const w = writes[i]!;
  let k = 0;
  for (let j = 0; j < i; j++) if (writes[j]!.node === w.node) k++;
  const layer = Math.floor(k / PER_LAYER);
  const inLayer = k % PER_LAYER;
  return out.set(
    NODE_X[w.node]! + ((inLayer % 3) - 1) * GAP,
    BASE.h + CUBE / 2 + 0.02 + layer * GAP,
    (Math.floor(inLayer / 3) - 0.5) * GAP,
  );
}

export function buildPlacementScene(ctx: SceneContext): SceneHandle<PlacementSceneState> {
  const { scene, colors } = ctx;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.scale.set(1, 0.72, 1);
  floor.position.set(0, -0.01, 0.7);
  scene.add(floor);

  const baseGeo = new THREE.BoxGeometry(BASE.w, BASE.h, BASE.d);
  const edgeGeo = new THREE.EdgesGeometry(baseGeo);
  const ledGeo = new THREE.SphereGeometry(0.06, 12, 8);
  const nodes = NODE_X.map((x, n) => {
    const material = new THREE.MeshStandardMaterial({ color: colors.panel2, roughness: 0.7, emissive: colors.bad, emissiveIntensity: 0 });
    const base = new THREE.Mesh(baseGeo, material);
    base.position.set(x, BASE.h / 2, 0);
    const edgeMat = new THREE.LineBasicMaterial({ color: colors.muted });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    base.add(edges);
    const ledMat = new THREE.MeshBasicMaterial({ color: colors.good });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(BASE.w / 2 - 0.18, 0, BASE.d / 2 + 0.01);
    base.add(led);
    scene.add(base);
    // The name sits just above the anchor point and the range just below it, whatever the range's line count.
    const anchor = new THREE.Vector3(x, 0.05, BASE.d / 2 + 0.55);
    const name = onTop(ctx.label(ctx.t({ en: `Node ${LETTERS[n]}`, ja: `ノード${LETTERS[n]}` }), { size: 0.27, background: colors.panel2, bold: true }));
    name.center.set(0.5, 0);
    name.position.copy(anchor);
    scene.add(name);
    return { material, edgeMat, ledMat, anchor, range: swappableLabel(ctx, scene, { size: 0.2, color: colors.muted }) };
  });

  const client = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: colors.accent2, roughness: 0.6 }));
  client.position.copy(CLIENT);
  scene.add(client);
  const clientLabel = onTop(ctx.label(ctx.t({ en: "App", ja: "アプリ" }), { size: 0.28, color: colors.text, bold: true }));
  clientLabel.position.set(0, 0.2, 3.55);
  scene.add(clientLabel);

  const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(CUBE, CUBE, CUBE), new THREE.MeshStandardMaterial({ roughness: 0.5 }), WRITES);
  const packets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial(), WRITES);
  for (const m of [cubes, packets]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    scene.add(m);
  }

  let state: PlacementSceneState | null = null;
  const progress = new Float32Array(WRITES);
  const slots = Array.from({ length: WRITES }, () => new THREE.Vector3());
  const pos = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const quat = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);

  const draw = () => {
    if (!state) return;
    for (let i = 0; i < WRITES; i++) {
      const p = progress[i]!;
      cubes.setMatrixAt(i, p >= 1 ? matrix.compose(slots[i]!, quat, one) : hidden);
      packets.setMatrixAt(i, p > 0 && p < 1 ? matrix.makeTranslation(hop(LAUNCH, slots[i]!, p, 1.6, pos)) : hidden);
    }
    cubes.instanceMatrix.needsUpdate = true;
    packets.instanceMatrix.needsUpdate = true;
  };

  return {
    update(next) {
      if (next.writes !== state?.writes) {
        progress.fill(0);
        next.writes.forEach((w, i) => {
          slot(next.writes, i, slots[i]!);
          const c = w.inRead ? colors.accent2 : colors.accent;
          cubes.setColorAt(i, c);
          packets.setColorAt(i, w.inRead ? colors.accent2 : colors.electron);
        });
        cubes.instanceColor!.needsUpdate = true;
        packets.instanceColor!.needsUpdate = true;
      }
      for (let i = next.sent; i < WRITES; i++) progress[i] = 0;
      if (ctx.reduced) for (let i = 0; i < next.sent; i++) progress[i] = 1;
      state = next;
      for (let n = 0; n < NODES; n++) {
        const node = nodes[n]!;
        node.range.set(ctx.t(next.ranges[n]!), node.anchor).center.set(0.5, 1);
        node.edgeMat.color.copy(next.visited[n] ? colors.accent2 : colors.muted);
        node.ledMat.color.copy(next.hot[n] ? colors.bad : colors.good);
        node.material.emissiveIntensity = next.hot[n] ? 0.45 : 0;
      }
      draw();
    },
    tick(dt, elapsed) {
      if (!state) return;
      for (let i = 0; i < state.sent; i++) if (progress[i]! < 1) progress[i] = Math.min(1, progress[i]! + dt / FLIGHT_S);
      if (!ctx.reduced)
        for (let n = 0; n < NODES; n++) if (state.hot[n]) nodes[n]!.material.emissiveIntensity = 0.35 + 0.2 * Math.sin(elapsed * 5);
      draw();
    },
  };
}
