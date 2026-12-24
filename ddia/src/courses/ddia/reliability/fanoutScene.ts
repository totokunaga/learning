import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { ANA, CELEBRITY, RING, STORE, followees, type Hop, type UserId } from "./fanout";

export type FanoutView = {
  readonly reader: UserId;
  /** The latest burst of work. A new `id` launches its packets. */
  readonly shot: { readonly id: number; readonly hops: readonly Hop[]; readonly openBox: UserId | null } | null;
};

const RADIUS = 4.3;
const FLIGHT = 0.9;
const STAGGER = 0.035;
const POOL = 64;

function spot(u: UserId): THREE.Vector3 {
  if (u === STORE) return new THREE.Vector3(0, 0.15, 0);
  if (u === CELEBRITY) return new THREE.Vector3(0, 1.9, 0);
  const a = ((u - 1) / RING) * Math.PI * 2 + Math.PI / 2;
  return new THREE.Vector3(Math.cos(a) * RADIUS, 0.35, Math.sin(a) * RADIUS);
}

const NAMES: Partial<Record<UserId, Bi>> = {
  [CELEBRITY]: { en: "Celebrity", ja: "有名人" },
  [ANA]: { en: "Ana", ja: "アナ" },
};

type Packet = { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; t: number; target: UserId; live: boolean };

/** The celebrity floats over the table of all posts. Followers sit in a ring, each with a timeline box beside them. */
export function buildFanout(ctx: SceneContext): SceneHandle<FanoutView> {
  const { colors, scene } = ctx;

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(RADIUS + 1.1, RADIUS + 1.1, 0.1, 64), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.9 }));
  ground.position.y = -0.05;
  scene.add(ground);

  const store = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 40), new THREE.MeshStandardMaterial({ color: colors.accent2, roughness: 0.5 }));
  store.position.copy(spot(STORE)).setY(0.25);
  scene.add(store);
  const storeLabel = ctx.label(ctx.t({ en: "All posts", ja: "全投稿" }), { size: 0.36, background: colors.panel2 });
  storeLabel.position.set(0, 0.6, 1.5);
  scene.add(storeLabel);

  const person = new THREE.SphereGeometry(1, 24, 16);
  const box = new THREE.BoxGeometry(0.42, 0.3, 0.42);
  const users = new Map<UserId, { body: THREE.Mesh; mail: THREE.Mesh; pulse: number; mailPulse: number }>();
  const baseColor = colors.muted.clone().lerp(colors.off, 0.3);
  const mailColor = colors.line.clone().lerp(colors.muted, 0.25);
  for (let u = 0; u <= RING; u++) {
    const p = spot(u);
    const body = new THREE.Mesh(person, new THREE.MeshStandardMaterial({ color: u === CELEBRITY ? colors.warn : baseColor, roughness: 0.4 }));
    body.scale.setScalar(u === CELEBRITY ? 0.55 : 0.3);
    body.position.copy(p);
    body.userData.pick = u === CELEBRITY ? undefined : String(u);
    scene.add(body);
    const out = p.clone().setY(0).normalize().multiplyScalar(0.62);
    const mail = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: mailColor, roughness: 0.6 }));
    mail.position.copy(p).add(out).setY(0.15);
    if (u === CELEBRITY) mail.visible = false;
    scene.add(mail);
    users.set(u, { body, mail, pulse: 0, mailPulse: 0 });
  }
  for (const [u, name] of Object.entries(NAMES)) {
    const id = Number(u);
    const label = ctx.label(ctx.t(name!), { size: 0.4, background: colors.panel2 });
    const p = spot(id);
    label.position.copy(p).add(id === CELEBRITY ? new THREE.Vector3(0, 1.0, 0) : p.clone().setY(0).normalize().multiplyScalar(0.9).setY(0.55));
    scene.add(label);
  }

  // Faint lines for every follow, brighter for the people the reader follows.
  const edges: number[] = [];
  for (let u = 1; u <= RING; u++) for (const v of followees(u)) edges.push(...spot(u).toArray(), ...spot(v).toArray());
  const net = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(edges, 3)),
    new THREE.LineBasicMaterial({ color: colors.line, transparent: true, opacity: 0.55 }),
  );
  scene.add(net);
  const mine = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: colors.electron }));
  scene.add(mine);

  const readerLabel = ctx.label(ctx.t({ en: "Reader", ja: "読む人" }), { size: 0.38, color: colors.bg, background: colors.electron });
  scene.add(readerLabel);

  const kindColor: Record<Hop["kind"], THREE.Color> = { store: colors.accent2, deliver: colors.accent, fetch: colors.electron };
  const dot = new THREE.SphereGeometry(0.13, 12, 8);
  const packets: Packet[] = Array.from({ length: POOL }, () => {
    const mesh = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: colors.accent }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, from: new THREE.Vector3(), to: new THREE.Vector3(), t: 0, target: 0, live: false };
  });

  let shotId = -1;
  let reader = -1;

  const land = (p: Packet, hop: Hop) => {
    const u = users.get(hop.to);
    if (hop.to === STORE) store.scale.setScalar(1.15);
    else if (u && hop.kind === "deliver") u.mailPulse = 1;
    else if (u) u.pulse = 1;
    p.live = false;
    p.mesh.visible = false;
  };

  const hopsOf = new Map<Packet, Hop>();

  return {
    update(view) {
      if (view.reader !== reader) {
        reader = view.reader;
        readerLabel.position.copy(spot(reader)).add(spot(reader).setY(0).normalize().multiplyScalar(0.95)).setY(0.95);
        const seg: number[] = [];
        for (const v of followees(reader)) seg.push(...spot(reader).toArray(), ...spot(v).toArray());
        mine.geometry.dispose();
        mine.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
        for (const [u, s] of users) if (u !== CELEBRITY) (s.body.material as THREE.MeshStandardMaterial).color.copy(u === reader ? colors.electron : baseColor);
      }
      if (!view.shot || view.shot.id === shotId) return;
      shotId = view.shot.id;
      if (ctx.reduced) for (const st of users.values()) st.pulse = st.mailPulse = 0;
      if (view.shot.openBox !== null) users.get(view.shot.openBox)!.mailPulse = 1;
      view.shot.hops.slice(0, POOL).forEach((hop, i) => {
        const p = packets[i]!;
        p.from.copy(spot(hop.from));
        p.to.copy(hop.kind === "deliver" ? users.get(hop.to)!.mail.position : spot(hop.to));
        p.t = -i * STAGGER;
        p.target = hop.to;
        (p.mesh.material as THREE.MeshBasicMaterial).color.copy(kindColor[hop.kind]);
        hopsOf.set(p, hop);
        if (ctx.reduced) land(p, hop);
        else {
          p.live = true;
          p.mesh.visible = false;
        }
      });
    },
    tick(dt) {
      for (const p of packets) {
        if (!p.live) continue;
        p.t += dt / FLIGHT;
        if (p.t < 0) continue;
        if (p.t >= 1) {
          land(p, hopsOf.get(p)!);
          continue;
        }
        p.mesh.visible = true;
        p.mesh.position.lerpVectors(p.from, p.to, p.t);
        p.mesh.position.y += Math.sin(p.t * Math.PI) * 1.2;
      }
      const s = store.scale.x;
      if (s > 1) store.scale.setScalar(ctx.reduced ? 1 : Math.max(1, s - dt * 0.6));
      for (const [u, st] of users) {
        if (u === CELEBRITY) continue;
        st.pulse = ctx.reduced ? st.pulse : Math.max(0, st.pulse - dt * 1.5);
        st.mailPulse = ctx.reduced ? st.mailPulse : Math.max(0, st.mailPulse - dt * 1.2);
        st.body.scale.setScalar(0.3 * (1 + st.pulse * 0.45));
        st.mail.scale.setScalar(1 + st.mailPulse * 0.5);
        (st.mail.material as THREE.MeshStandardMaterial).color.copy(mailColor).lerp(colors.accent, st.mailPulse);
      }
    },
  };
}
