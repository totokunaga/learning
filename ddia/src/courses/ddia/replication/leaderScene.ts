import * as THREE from "three";
import type { LabelOptions, SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { MAX_WRITES, NODES, lost, type Packet, type Place, type Sim } from "./leader";

export const NODE_NAMES = ["A", "B", "C"] as const;

const POS: Record<Place, THREE.Vector3> = {
  client: new THREE.Vector3(-3.3, 0, 1.0),
  0: new THREE.Vector3(-0.8, 0, 0.4),
  1: new THREE.Vector3(1.9, 0, -1.5),
  2: new THREE.Vector3(2.8, 0, 1.8),
};
const PORT_Y = 0.55;
const CUBE_H = 0.17;
const CUBE_GAP = 0.21;
const STACK_Y = 0.42;
const UP = new THREE.Vector3(0, 1, 0);

const ROLE: Record<"leader" | "sync" | "async" | "down", Bi> = {
  leader: { en: "leader", ja: "リーダー" },
  sync: { en: "sync", ja: "同期" },
  async: { en: "async", ja: "非同期" },
  down: { en: "crashed", ja: "停止" },
};

/** A text sprite that can be replaced when its text changes. */
function labelSlot(ctx: SceneContext, at: THREE.Vector3, options: LabelOptions) {
  let sprite: THREE.Sprite | null = null;
  let text = "";
  return (next: string) => {
    if (next === text) return;
    text = next;
    if (sprite) {
      ctx.scene.remove(sprite);
      sprite.material.map?.dispose();
      sprite.material.dispose();
    }
    sprite = ctx.label(next, options);
    sprite.material.depthTest = false;
    sprite.renderOrder = 10;
    sprite.position.copy(at);
    ctx.scene.add(sprite);
  };
}

function placeBetween(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  const dir = b.clone().sub(a);
  const len = dir.length();
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.scale.set(1, Math.max(len, 0.001), 1);
}

const PACKET_COLOR: Record<Packet["kind"], keyof SceneContext["colors"]> = {
  request: "electron",
  replicate: "accent",
  ack: "accent2",
  ok: "good",
};

export function buildLeaderScene(ctx: SceneContext): SceneHandle<Sim> {
  const { scene, colors } = ctx;
  const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...extra });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.5, 64), flat(colors.panel));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.01, 0.3);
  scene.add(floor);

  // The client: a small laptop.
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.75), flat(colors.line));
  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.06), flat(colors.line));
  screen.position.set(0, 0.38, -0.36);
  screen.rotation.x = -0.18;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.56), flat(colors.electron, { emissive: colors.electron, emissiveIntensity: 0.35 }));
  glass.position.set(0, 0.38, -0.325);
  glass.rotation.x = -0.18;
  laptop.add(base, screen, glass);
  laptop.position.copy(POS.client).setY(0.05);
  scene.add(laptop);
  labelSlot(ctx, POS.client.clone().add(new THREE.Vector3(0, -0.45, 0.75)), { size: 0.34, background: colors.panel2 })(
    ctx.t({ en: "Client", ja: "クライアント" }),
  );

  // Nodes: a pedestal with a colored rim, and the log as a stack of cubes on top.
  const pedestalGeo = new THREE.CylinderGeometry(0.78, 0.88, 0.36, 40);
  const rimGeo = new THREE.TorusGeometry(0.83, 0.05, 8, 48);
  const cubeGeo = new THREE.BoxGeometry(0.62, CUBE_H, 0.62);
  const cubeMat = flat(new THREE.Color(0xffffff));
  const ghostMat = new THREE.MeshBasicMaterial({ color: colors.muted, transparent: true, opacity: 0.16, depthWrite: false });
  const nodes = NODES.map((id) => {
    const g = new THREE.Group();
    g.position.copy(POS[id]);
    g.userData.pick = `node-${id}`;
    const pedestalMat = flat(colors.panel2.clone());
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = 0.18;
    const rimMat = flat(colors.muted.clone(), { emissive: colors.muted.clone(), emissiveIntensity: 0.25 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.36;
    const cubes = new THREE.InstancedMesh(cubeGeo, cubeMat, MAX_WRITES);
    const ghosts = new THREE.InstancedMesh(cubeGeo, ghostMat, MAX_WRITES);
    cubes.count = ghosts.count = MAX_WRITES;
    for (let i = 0; i < MAX_WRITES; i++) cubes.setColorAt(i, colors.accent);
    g.add(pedestal, rim, cubes, ghosts);
    scene.add(g);
    const label = labelSlot(ctx, POS[id].clone().add(new THREE.Vector3(0, -0.5, 1.05)), { size: 0.34, background: colors.panel2 });
    return { g, pedestalMat, rimMat, cubes, ghosts, label, scale: Array<number>(MAX_WRITES).fill(0), ghost: Array<boolean>(MAX_WRITES).fill(false), sinkY: 0 };
  });

  // The leader's crown floats above the top of its stack.
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), flat(colors.warn, { emissive: colors.warn, emissiveIntensity: 0.4 }));
  crown.scale.setScalar(0);
  scene.add(crown);

  // Links from the leader to each node, and from the client to the leader. Two halves, so a cut link can open a gap.
  const linkGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);
  const linkFor = (pick: string | null) => {
    const mat = new THREE.MeshBasicMaterial({ color: colors.muted.clone(), transparent: true, opacity: 0.7 });
    const halves = [new THREE.Mesh(linkGeo, mat), new THREE.Mesh(linkGeo, mat)];
    for (const h of halves) {
      if (pick) h.userData.pick = pick;
      scene.add(h);
    }
    return { mat, halves, gap: 0, visible: 0 };
  };
  const links = NODES.map((id) => linkFor(`node-${id}`));
  const clientLink = linkFor(null);

  // Packets: a small pool of glowing spheres.
  const packetGeo = new THREE.SphereGeometry(0.13, 16, 12);
  const pool = Array.from({ length: 40 }, () => {
    const m = new THREE.Mesh(packetGeo, flat(colors.accent.clone(), { emissive: colors.accent.clone(), emissiveIntensity: 0.9 }));
    m.visible = false;
    scene.add(m);
    return m;
  });

  let sim: Sim | null = null;
  let sinceUpdate = 0;
  const leaderAt = POS[0].clone();
  let crownTarget = 0;
  const matrix = new THREE.Matrix4();
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  const place = (p: Place) => (p === "client" ? POS.client : POS[p]);

  function drawLink(link: ReturnType<typeof linkFor>, a: THREE.Vector3, b: THREE.Vector3) {
    const dir = b.clone().sub(a);
    const len = dir.length();
    dir.normalize();
    const start = a.clone().addScaledVector(dir, 0.85);
    const end = b.clone().addScaledVector(dir, -0.85);
    const inner = Math.max(0.001, (len - link.gap) / 2 - 0.85);
    placeBetween(link.halves[0]!, start, start.clone().addScaledVector(dir, inner));
    placeBetween(link.halves[1]!, end.clone().addScaledVector(dir, -inner), end);
    link.mat.opacity = 0.7 * link.visible;
    for (const h of link.halves) h.visible = link.visible > 0.02;
  }

  return {
    update(s) {
      sim = s;
      sinceUpdate = 0;
      const lostSet = new Set(lost(s));
      const leaderLen = s.leader === null ? 0 : s.nodes[s.leader]!.log.length;
      for (const id of NODES) {
        const n = s.nodes[id]!;
        const view = nodes[id]!;
        const role = !n.up ? "down" : s.leader === id ? "leader" : n.mode;
        view.label(`${NODE_NAMES[id]} · ${ctx.t(ROLE[role])}`);
        const rim = { leader: colors.warn, sync: colors.accent2, async: colors.muted, down: colors.bad }[role];
        view.rimMat.color.copy(rim);
        view.rimMat.emissive.copy(rim);
        view.pedestalMat.color.copy(n.up ? colors.panel2 : colors.off);
        n.log.forEach((w, i) => view.cubes.setColorAt(i, n.up ? colors.accent : lostSet.has(w) ? colors.bad : colors.off));
        if (view.cubes.instanceColor) view.cubes.instanceColor.needsUpdate = true;
        for (let i = 0; i < MAX_WRITES; i++) view.ghost[i] = n.up && s.leader !== id && i >= n.log.length && i < leaderLen;
        view.sinkY = n.up ? 0 : -0.12;
      }
      if (s.leader !== null) crownTarget = 1;
      else crownTarget = 0;
    },

    tick(dt) {
      if (!sim) return;
      const s = sim;
      const k = ctx.reduced ? 1 : 1 - Math.exp(-dt * 10);
      sinceUpdate += dt * 1000;
      const now = s.now + (ctx.reduced ? 0 : Math.min(sinceUpdate, 60));

      if (s.leader !== null) leaderAt.lerp(POS[s.leader], k);

      for (const id of NODES) {
        const view = nodes[id]!;
        const n = s.nodes[id]!;
        view.g.position.y += (view.sinkY - view.g.position.y) * k;
        for (let i = 0; i < MAX_WRITES; i++) {
          const target = i < n.log.length ? 1 : 0;
          view.scale[i]! += (target - view.scale[i]!) * (ctx.reduced ? 1 : 1 - Math.exp(-dt * 14));
          const sc = view.scale[i]!;
          const y = STACK_Y + CUBE_H / 2 + i * CUBE_GAP;
          matrix.makeScale(sc || 0.0001, sc || 0.0001, sc || 0.0001).setPosition(0, y, 0);
          view.cubes.setMatrixAt(i, matrix);
          const gs = view.ghost[i] ? 0.98 : 0.0001;
          matrix.makeScale(gs, gs, gs).setPosition(0, y, 0);
          view.ghosts.setMatrixAt(i, matrix);
        }
        view.cubes.instanceMatrix.needsUpdate = true;
        view.ghosts.instanceMatrix.needsUpdate = true;

        const link = links[id]!;
        const shown = s.leader !== null && s.leader !== id && n.up ? 1 : 0;
        link.visible += (shown - link.visible) * k;
        link.gap += ((n.linked ? 0 : 0.9) - link.gap) * k;
        link.mat.color.copy(n.linked ? colors.muted : colors.bad);
        tmpA.copy(leaderAt).setY(PORT_Y);
        tmpB.copy(POS[id]).setY(PORT_Y);
        drawLink(link, tmpA, tmpB);
      }
      clientLink.visible += ((s.leader !== null ? 1 : 0) - clientLink.visible) * k;
      drawLink(clientLink, tmpA.copy(POS.client).setY(PORT_Y), tmpB.copy(leaderAt).setY(PORT_Y));

      const top = s.leader === null ? 0 : s.nodes[s.leader]!.log.length;
      crown.scale.setScalar(crown.scale.x + (crownTarget - crown.scale.x) * k);
      crown.position.set(leaderAt.x, STACK_Y + top * CUBE_GAP + 0.45, leaderAt.z);
      if (!ctx.reduced) crown.rotation.y += dt * 1.2;

      pool.forEach((m, i) => {
        const p = s.packets[i];
        m.visible = !!p;
        if (!p) return;
        const t = THREE.MathUtils.clamp((now - p.sentAt) / (p.arriveAt - p.sentAt), 0, 1);
        tmpA.copy(place(p.from)).setY(PORT_Y);
        tmpB.copy(place(p.to)).setY(PORT_Y);
        m.position.lerpVectors(tmpA, tmpB, t);
        m.position.y += Math.sin(Math.PI * t) * 0.55;
        const c = colors[PACKET_COLOR[p.kind]];
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.color.copy(c);
        mat.emissive.copy(c);
        m.scale.setScalar(p.kind === "replicate" ? 1 + 0.25 * Math.min(p.writes.length - 1, 4) : 1);
      });
    },
  };
}
