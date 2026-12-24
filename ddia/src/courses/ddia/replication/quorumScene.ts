import * as THREE from "three";
import type { LabelOptions, SceneContext, SceneHandle } from "../../../components/ThreeView";
import { N, type Quorum } from "./quorum";

export const REPLICA_NAMES = ["1", "2", "3", "4", "5"] as const;

const RING = 2.7;
const PORT_Y = 0.55;
/** Seconds for a request to reach the replicas that answer first, and for their answers to come back. */
const OUT = 0.6;
const BACK = 0.6;

const at = (i: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
  return new THREE.Vector3(Math.cos(a) * RING, 0, Math.sin(a) * RING);
};
const CENTER = new THREE.Vector3(0, 0, 0);

function labelSlot(ctx: SceneContext, position: THREE.Vector3, options: LabelOptions) {
  let sprite: THREE.Sprite | null = null;
  let key = "";
  return (text: string, color?: THREE.Color) => {
    const next = `${text}|${color?.getHexString() ?? ""}`;
    if (next === key) return;
    key = next;
    if (sprite) {
      ctx.scene.remove(sprite);
      sprite.material.map?.dispose();
      sprite.material.dispose();
    }
    sprite = ctx.label(text, { ...options, color });
    sprite.material.depthTest = false;
    sprite.renderOrder = 10;
    sprite.position.copy(position);
    ctx.scene.add(sprite);
  };
}

type Flight = { readonly mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; start: number; end: number; fade: boolean };

export function buildQuorumScene(ctx: SceneContext): SceneHandle<Quorum> {
  const { scene, colors } = ctx;
  const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...extra });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.9, 64), flat(colors.panel));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  scene.add(floor);
  const track = new THREE.Mesh(new THREE.TorusGeometry(RING, 0.025, 6, 96), new THREE.MeshBasicMaterial({ color: colors.line }));
  track.rotation.x = Math.PI / 2;
  track.position.y = 0.02;
  scene.add(track);

  const client = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), flat(colors.electron, { emissive: colors.electron, emissiveIntensity: 0.3, flatShading: true }));
  client.position.set(0, 0.5, 0);
  scene.add(client);
  const clientLabel = labelSlot(ctx, new THREE.Vector3(0, -0.1, 0.85), { size: 0.3, background: colors.panel2 });

  const pedestalGeo = new THREE.CylinderGeometry(0.62, 0.7, 0.42, 36);
  const rimGeo = new THREE.TorusGeometry(0.67, 0.06, 8, 40);
  const replicas = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group();
    g.position.copy(at(i));
    g.userData.pick = `replica-${i}`;
    const body = flat(colors.panel2.clone());
    const pedestal = new THREE.Mesh(pedestalGeo, body);
    pedestal.position.y = 0.21;
    const rimMat = flat(colors.line.clone(), { emissive: colors.line.clone(), emissiveIntensity: 0.4 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.43;
    g.add(pedestal, rim);
    scene.add(g);
    const version = labelSlot(ctx, at(i).add(new THREE.Vector3(0, 1.05, 0)), { size: 0.42, background: colors.panel2, bold: true });
    const name = labelSlot(ctx, at(i).add(new THREE.Vector3(0, -0.1, 0.95)), { size: 0.26 });
    return { g, body, rimMat, version, name, sink: 0, shown: 1 };
  });

  const packetGeo = new THREE.SphereGeometry(0.12, 14, 10);
  const pool: Flight[] = Array.from({ length: 24 }, () => {
    const mesh = new THREE.Mesh(packetGeo, flat(colors.accent.clone(), { emissive: colors.accent.clone(), emissiveIntensity: 0.9, transparent: true }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, from: CENTER, to: CENTER, start: Infinity, end: Infinity, fade: false };
  });

  let q: Quorum | null = null;
  let shownOp = 0;
  let clock = 0;
  let opStart = -Infinity;
  /** The versions on screen, which lag the true ones until the packets land. */
  let displayed: number[] = Array(N).fill(1);

  function launch(i: number, from: THREE.Vector3, to: THREE.Vector3, start: number, end: number, color: THREE.Color, fade = false) {
    const f = pool[i];
    if (!f) return;
    Object.assign(f, { from: from.clone().setY(PORT_Y), to: to.clone().setY(PORT_Y), start, end, fade });
    const mat = f.mesh.material as THREE.MeshStandardMaterial;
    mat.color.copy(color);
    mat.emissive.copy(color);
  }

  function paint() {
    if (!q) return;
    const op = q.last;
    for (let i = 0; i < N; i++) {
      const r = replicas[i]!;
      const up = q.up[i]!;
      const inWrite = op?.kind === "write" && op.ok && op.stored.includes(i);
      const inRead = op?.kind === "read" && op.ok && op.answered.includes(i);
      const rim = !up ? colors.off : inWrite ? colors.accent : inRead ? colors.accent2 : colors.line;
      r.rimMat.color.copy(rim);
      r.rimMat.emissive.copy(rim);
      r.body.color.copy(up ? colors.panel2 : colors.off);
      r.sink = up ? 0 : -0.16;
      const v = displayed[i]!;
      r.version(`v${v}`, !up ? colors.muted : v === q.latest ? colors.accent : colors.bad);
      r.name(ctx.t({ en: `replica ${REPLICA_NAMES[i]}`, ja: `レプリカ${REPLICA_NAMES[i]}` }), colors.muted);
    }
    clientLabel(ctx.t({ en: "Client", ja: "クライアント" }), colors.text);
  }

  return {
    update(next) {
      const prev = q;
      q = next;
      const op = next.last;
      if (op && op.id !== shownOp) {
        shownOp = op.id;
        opStart = clock;
        for (const f of pool) f.start = f.end = Infinity;
        const fast = op.ok ? (op.kind === "write" ? op.stored : op.answered) : [];
        const color = op.kind === "write" ? colors.accent : colors.accent2;
        let k = 0;
        for (const i of op.sent) {
          const slow = !fast.includes(i);
          launch(k++, CENTER, at(i), clock, clock + (slow ? OUT * 3 : OUT), color, slow);
        }
        for (const i of fast) launch(k++, at(i), CENTER, clock + OUT, clock + OUT + BACK, colors.good);
        if (op.kind === "read") for (const i of op.repaired) launch(k++, CENTER, at(i), clock + OUT + BACK, clock + 2 * OUT + BACK, colors.accent);
        // Versions change on screen when the packet that carries them lands.
        displayed = [...(prev?.versions ?? next.versions)];
        if (ctx.reduced) displayed = [...next.versions];
      } else {
        displayed = [...next.versions];
        opStart = -Infinity;
      }
      paint();
    },

    tick(dt) {
      if (!q) return;
      clock += dt;
      const k = ctx.reduced ? 1 : 1 - Math.exp(-dt * 10);
      for (const r of replicas) r.g.position.y += (r.sink - r.g.position.y) * k;
      if (!ctx.reduced) client.rotation.y += dt * 0.4;

      const op = q.last;
      if (op && opStart > -Infinity) {
        const age = clock - opStart;
        const landed = op.kind === "write" ? age >= OUT : age >= 2 * OUT + BACK;
        if (landed && displayed.some((v, i) => v !== q!.versions[i])) {
          displayed = [...q.versions];
          paint();
        }
      }

      for (const f of pool) {
        const live = clock >= f.start && clock <= f.end + (f.fade ? 0 : 0.05);
        f.mesh.visible = live && !ctx.reduced;
        if (!f.mesh.visible) continue;
        const t = THREE.MathUtils.clamp((clock - f.start) / (f.end - f.start), 0, 1);
        f.mesh.position.lerpVectors(f.from, f.to, f.fade ? t * 0.6 : t);
        f.mesh.position.y += Math.sin(Math.PI * t) * 0.35;
        const mat = f.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = f.fade ? 1 - t : 1;
      }
    },
  };
}
