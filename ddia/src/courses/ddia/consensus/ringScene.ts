import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { MAX_LOG, MINORITY_SIDE, SIZE, isLeader, type Cluster, type Message, type MessageKind } from "./election";

export type Flight = { readonly id: number; readonly messages: readonly Message[] };

export type RingState = {
  readonly cluster: Cluster;
  readonly selected: number | null;
  readonly flight: Flight | null;
};

/** How long one leg of a message takes on screen, in seconds. Two legs make one action. */
export const LEG_S = 0.55;
export const FLIGHT_MS = Math.round((LEG_S * 2 + 0.1) * 1000);

const RADIUS = 2.2;
const NODE_R = 0.42;
const NODE_H = 0.34;
const CUBE = 0.15;
const CUBE_GAP = 0.035;
/** Labels sit just outside the ring, so they never cover another node or a log stack. */
const LABEL_OUT = 1.1;

/** N1 and N2 sit on the left so the cut can be one straight wall. */
const ANGLES = [144, 216, 288, 0, 72].map((d) => THREE.MathUtils.degToRad(d));
export const NODE_POS = ANGLES.map((a) => new THREE.Vector3(RADIUS * Math.cos(a), 0, -RADIUS * Math.sin(a)));
const WALL_X = -0.25 * RADIUS;

const side = (i: number) => (MINORITY_SIDE.includes(i) ? 0 : 1);

export function buildRing(ctx: SceneContext): SceneHandle<RingState> {
  const { scene, colors, t } = ctx;
  const ease = (dt: number, rate = 9) => (ctx.reduced ? 1 : 1 - Math.exp(-dt * rate));

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(RADIUS + 1.0, 64),
    new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  scene.add(floor);

  // Every pair of nodes has a link. Links that cross the wall go dim when the network is cut.
  const pairs: [number, number][] = [];
  for (let a = 0; a < SIZE; a++) for (let b = a + 1; b < SIZE; b++) pairs.push([a, b]);
  const linkGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 6);
  const links = pairs.map(([a, b]) => {
    const pa = NODE_POS[a]!;
    const pb = NODE_POS[b]!;
    const mat = new THREE.MeshStandardMaterial({ color: colors.line, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(linkGeo, mat);
    m.position.copy(pa).add(pb).multiplyScalar(0.5).setY(0.06);
    m.scale.y = pa.distanceTo(pb);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pb.clone().sub(pa).normalize());
    scene.add(m);
    return { mat, crosses: side(a) !== side(b) };
  });

  const wallMat = new THREE.MeshStandardMaterial({ color: colors.bad, transparent: true, opacity: 0.4, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, (RADIUS + 0.9) * 2), wallMat);
  wall.position.set(WALL_X, 0.75, 0);
  wall.scale.y = 0.001;
  scene.add(wall);

  const bodyGeo = new THREE.CylinderGeometry(NODE_R, NODE_R, NODE_H, 40);
  const ringGeo = new THREE.TorusGeometry(NODE_R + 0.16, 0.035, 8, 48);
  const pickGeo = new THREE.TorusGeometry(NODE_R + 0.3, 0.03, 8, 48);
  const cubeGeo = new THREE.BoxGeometry(CUBE * 1.6, CUBE, CUBE * 1.6);
  const termColors = [colors.electron, colors.accent2, colors.warn, colors.good, colors.bad, colors.text];
  const termColor = (term: number) => termColors[(term - 1) % termColors.length]!;

  type View = {
    group: THREE.Group;
    out: THREE.Vector3;
    bodyMat: THREE.MeshStandardMaterial;
    leaderRing: THREE.Mesh;
    pickRing: THREE.Mesh;
    cubes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[];
    label: THREE.Sprite | null;
    labelText: string;
    color: THREE.Color;
    y: number;
    opacity: number;
    lead: number;
    picked: number;
  };

  const nodes: View[] = NODE_POS.map((p, i) => {
    // Nodes at the back get their label lifted, so it clears the node's log stack on screen.
    const out = p.clone().setY(0).normalize().multiplyScalar(LABEL_OUT).setY(0.3 + 0.9 * Math.max(0, -p.z / RADIUS));
    const group = new THREE.Group();
    group.position.copy(p);
    group.userData.pick = `node-${i}`;
    const bodyMat = new THREE.MeshStandardMaterial({ color: colors.muted, roughness: 0.55, metalness: 0.1, transparent: true });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = NODE_H / 2;
    group.add(body);
    const leaderRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: colors.accent }));
    leaderRing.rotation.x = Math.PI / 2;
    leaderRing.position.y = 0.03;
    group.add(leaderRing);
    const pickRing = new THREE.Mesh(pickGeo, new THREE.MeshBasicMaterial({ color: colors.accent2 }));
    pickRing.rotation.x = Math.PI / 2;
    pickRing.position.y = 0.02;
    group.add(pickRing);
    const cubes = Array.from({ length: MAX_LOG }, (_, k) => {
      const mat = new THREE.MeshStandardMaterial({ color: colors.electron, transparent: true, roughness: 0.4 });
      const mesh = new THREE.Mesh(cubeGeo, mat);
      mesh.position.y = NODE_H + CUBE_GAP + CUBE / 2 + k * (CUBE + CUBE_GAP);
      mesh.visible = false;
      group.add(mesh);
      return { mesh, mat };
    });
    scene.add(group);
    return { group, out, bodyMat, leaderRing, pickRing, cubes, label: null, labelText: "", color: colors.muted.clone(), y: 0, opacity: 1, lead: 0, picked: 0 };
  });

  const packetGeo = new THREE.SphereGeometry(0.12, 16, 12);
  const kindColor: Record<MessageKind, THREE.Color> = {
    ask: colors.warn,
    yes: colors.good,
    ack: colors.good,
    no: colors.bad,
    reject: colors.bad,
    append: colors.electron,
  };
  const packets = Array.from({ length: (SIZE - 1) * 2 }, () => {
    const mat = new THREE.MeshBasicMaterial({ color: colors.warn, transparent: true });
    const mesh = new THREE.Mesh(packetGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, mat };
  });

  let state: RingState | null = null;
  let flightId: number | null = null;
  let flightStart = 0;
  let now = 0;
  let wallTarget = 0;

  function setLabel(v: View, text: string) {
    if (v.labelText === text) return;
    if (v.label) {
      v.group.remove(v.label);
      v.label.material.map?.dispose();
      v.label.material.dispose();
    }
    // Labels at the back are drawn larger, so perspective doesn't shrink them below the front ones.
    v.label = ctx.label(text, { size: 0.26 * (1 + 0.45 * Math.max(0, -v.group.position.z / RADIUS)), background: colors.panel2 });
    v.label.position.copy(v.out);
    v.group.add(v.label);
    v.labelText = text;
  }

  function update(s: RingState) {
    state = s;
    if (s.flight && s.flight.id !== flightId) {
      flightId = s.flight.id;
      flightStart = now;
    }
    wallTarget = s.cluster.cut ? 1 : 0.001;
    for (const l of links) {
      l.mat.color.copy(l.crosses && s.cluster.cut ? colors.bad : colors.line);
      l.mat.opacity = l.crosses && s.cluster.cut ? 0.25 : 0.9;
    }
    s.cluster.nodes.forEach((n, i) => {
      const v = nodes[i]!;
      const name = `N${i + 1}`;
      setLabel(
        v,
        n.up
          ? `${name}\n${t({ en: `epoch ${n.term}`, ja: `エポック${n.term}` })}`
          : `${name}\n${t({ en: "crashed", ja: "故障中" })}`,
      );
      n.log.forEach((e, k) => {
        const c = v.cubes[k];
        if (!c) return;
        c.mesh.visible = true;
        c.mat.color.copy(termColor(e.term));
        c.mat.opacity = k < n.committed ? 1 : 0.35;
      });
      for (let k = n.log.length; k < MAX_LOG; k++) v.cubes[k]!.mesh.visible = false;
    });
  }

  function tick(dt: number, elapsed: number) {
    now = elapsed;
    if (!state) return;
    const k = ease(dt);
    wall.scale.y += (wallTarget - wall.scale.y) * k;
    wall.visible = wall.scale.y > 0.01;

    state.cluster.nodes.forEach((n, i) => {
      const v = nodes[i]!;
      const leads = isLeader(n, i);
      const target = !n.up ? colors.off : leads ? colors.accent : n.leader === null ? colors.warn : colors.muted;
      v.color.lerp(target, k);
      v.bodyMat.color.copy(v.color);
      v.y += ((n.up ? 0 : -0.22) - v.y) * k;
      v.opacity += ((n.up ? 1 : 0.45) - v.opacity) * k;
      v.bodyMat.opacity = v.opacity;
      v.group.position.y = v.y;
      v.lead += ((leads ? 1 : 0) - v.lead) * k;
      const pulse = ctx.reduced ? 1 : 1 + 0.06 * Math.sin(elapsed * 4);
      v.leaderRing.scale.setScalar(Math.max(0.001, v.lead * pulse));
      v.leaderRing.visible = v.lead > 0.02;
      v.picked += ((state!.selected === i ? 1 : 0) - v.picked) * k;
      v.pickRing.scale.setScalar(Math.max(0.001, v.picked));
      v.pickRing.visible = v.picked > 0.02;
    });

    const flight = state.flight;
    const age = elapsed - flightStart;
    packets.forEach((p, j) => {
      const m = flight && !ctx.reduced ? flight.messages[j] : undefined;
      if (!m) {
        p.mesh.visible = false;
        return;
      }
      const start = m.leg * (LEG_S + 0.05);
      const u = THREE.MathUtils.clamp((age - start) / LEG_S, 0, 1);
      // A dropped message stops partway and fades, where the cut or the crashed node swallows it.
      const end = m.delivered ? 1 : 0.45;
      const s = Math.min(u, end);
      const a = NODE_POS[m.from]!;
      const b = NODE_POS[m.to]!;
      p.mesh.position.lerpVectors(a, b, s).setY(0.55 + Math.sin(Math.PI * s) * 0.6);
      p.mat.color.copy(kindColor[m.kind]);
      const fade = m.delivered ? (u >= 1 ? 0 : 1) : 1 - THREE.MathUtils.clamp((u - end) / (1 - end), 0, 1);
      p.mat.opacity = fade;
      p.mesh.visible = age >= start && fade > 0.01;
    });
  }

  return { update, tick };
}
