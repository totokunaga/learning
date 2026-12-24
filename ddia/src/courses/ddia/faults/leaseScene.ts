import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { believesAt, frozenAt, LEASE_S, leaseAt, storedAt, type Actor, type Client, type LeaseRun, type Msg } from "./lease";
import { approach, easeK, fitBox, flat, place, server } from "./props";

export type LeaseView = { readonly run: LeaseRun; readonly t: number };

export const LEASE_TARGET = [0, 1.5, 0] as const;
const HALF_W = 4.05;
const HALF_H = 2.85;
const CLIENT_X = 2.6;
const LOCK_Y = 2.75;
const FENCE_R = 1.15;
const FENCE_POSTS = 18;
const SLAB_H = 0.16;
const POOL = 8;
const TOKENS = [33, 34] as const;

/** Where messages leave and arrive for each actor. Writes stop at the fence in front of the storage. */
function anchor(actor: Actor, toward: Actor): THREE.Vector3 {
  switch (actor) {
    case "c1":
      return new THREE.Vector3(-CLIENT_X + 0.65, 1.05, 0);
    case "c2":
      return new THREE.Vector3(CLIENT_X - 0.65, 1.05, 0);
    case "lock":
      return new THREE.Vector3(toward === "c1" ? -0.45 : 0.45, LOCK_Y - 0.45, 0);
    case "storage":
      return new THREE.Vector3(toward === "c1" ? -FENCE_R : FENCE_R, 0.75, 0);
  }
}

export function buildLeaseScene(ctx: SceneContext): SceneHandle<LeaseView> {
  const { scene, colors, t, controls } = ctx;
  controls.minPolarAngle = 0.9;
  controls.maxPolarAngle = 1.62;
  controls.minAzimuthAngle = -0.7;
  controls.maxAzimuthAngle = 0.7;
  const target = new THREE.Vector3(...LEASE_TARGET);
  const tint: Record<Client, THREE.Color> = { c1: colors.electron, c2: colors.warn };

  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.1, 1.8), flat(colors.panel.clone().lerp(colors.line, 0.4)));
  floor.position.y = -0.05;
  scene.add(floor);

  // The two clients.
  const clients = {
    c1: server(ctx, 1.1, 1.4, 0.9),
    c2: server(ctx, 1.1, 1.4, 0.9),
  };
  clients.c1.group.position.x = -CLIENT_X;
  clients.c2.group.position.x = CLIENT_X;
  for (const c of ["c1", "c2"] as const) {
    clients[c].leds.forEach((l) => {
      l.color.copy(tint[c]);
      l.emissive.copy(tint[c]);
      l.emissiveIntensity = 0.8;
    });
    scene.add(clients[c].group);
  }
  const name = { size: 0.26, color: colors.muted } as const;
  place(scene, ctx.label(t({ en: "client 1", ja: "クライアント1" }), name), -CLIENT_X, -0.25, 0.95);
  place(scene, ctx.label(t({ en: "client 2", ja: "クライアント2" }), name), CLIENT_X, -0.25, 0.95);

  // Ice around client 1 while it is paused.
  const iceMat = new THREE.MeshStandardMaterial({ color: colors.electron, transparent: true, opacity: 0, roughness: 0.2, depthWrite: false });
  const ice = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.75, 1.25), iceMat);
  ice.position.set(-CLIENT_X, 0.86, 0);
  scene.add(ice);
  const pausedLabel = place(
    scene,
    ctx.label(t({ en: "paused", ja: "一時停止中" }), { size: 0.22, background: colors.electron, color: colors.bg, bold: true }),
    -CLIENT_X,
    0.7,
    0.95,
  );
  let iceTarget = 0;

  // What each client believes it holds: a coin with its token.
  const coinGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.07, 32);
  const coins = {} as Record<Client, { group: THREE.Group; mat: THREE.MeshStandardMaterial; stale: THREE.Sprite }>;
  for (const c of ["c1", "c2"] as const) {
    const group = new THREE.Group();
    const mat = flat(tint[c].clone(), { metalness: 0.3 });
    const coin = new THREE.Mesh(coinGeo, mat);
    coin.rotation.x = Math.PI / 2;
    group.add(coin);
    place(group, ctx.label(String(c === "c1" ? TOKENS[0] : TOKENS[1]), { size: 0.24, bold: true, color: colors.bg }), 0, 0, 0.06);
    const stale = place(
      group,
      ctx.label(t({ en: "expired", ja: "期限切れ" }), { size: 0.2, background: colors.bad, color: colors.bg, bold: true }),
      0,
      0.5,
      0,
    );
    group.position.set(c === "c1" ? -CLIENT_X : CLIENT_X, 1.85, 0);
    scene.add(group);
    coins[c] = { group, mat, stale };
  }

  // The lock service: a padlock with the current lease's time left under it.
  const lock = new THREE.Group();
  lock.position.set(0, LOCK_Y, 0);
  const lockMat = flat(colors.accent2);
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.42), lockMat);
  lock.add(lockBody);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 12, 32, Math.PI), flat(colors.muted, { metalness: 0.5 }));
  shackle.position.y = 0.36;
  lock.add(shackle);
  scene.add(lock);
  place(scene, ctx.label(t({ en: "lock service", ja: "ロックサービス" }), name), 0, LOCK_Y + 0.95, 0);
  const barBack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), flat(colors.off));
  barBack.position.set(0, LOCK_Y - 0.62, 0);
  scene.add(barBack);
  const barMat = flat(colors.electron.clone(), { emissive: colors.electron.clone(), emissiveIntensity: 0.3 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.14), barMat);
  bar.position.set(0, LOCK_Y - 0.62, 0.01);
  scene.add(bar);
  let barTarget = 0;

  // The storage: a drum with one slab per write it took, and a fence that checks tokens.
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.62, 40), flat(colors.muted.clone().lerp(colors.panel2, 0.35)));
  drum.position.y = 0.31;
  scene.add(drum);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 8, 40), flat(colors.line));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.62;
  scene.add(rim);
  place(scene, ctx.label(t({ en: "storage", ja: "ストレージ" }), name), 0, -0.25, 0.95);
  const slabGeo = new THREE.BoxGeometry(0.9, SLAB_H, 0.62);
  const slabs = [0, 1].map((i) => {
    const mat = flat(colors.off.clone());
    const s = new THREE.Mesh(slabGeo, mat);
    s.position.y = 0.62 + SLAB_H / 2 + i * (SLAB_H + 0.02);
    s.visible = false;
    scene.add(s);
    return { mesh: s, mat };
  });
  const fenceMat = flat(colors.accent.clone(), { emissive: colors.accent.clone(), emissiveIntensity: 0.2 });
  const fence = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.75, 0.07), fenceMat, FENCE_POSTS);
  scene.add(fence);
  let fenceNow = 0;
  let fenceTarget = 0;
  const post = new THREE.Matrix4();
  const verdict = {
    corrupt: ctx.label(t({ en: "file corrupted", ja: "ファイルが壊れた" }), { size: 0.24, background: colors.bad, color: colors.bg, bold: true }),
    reject: ctx.label(t({ en: "33 is too old: rejected", ja: "33は古いので拒否" }), {
      size: 0.24,
      background: colors.accent,
      color: colors.bg,
      bold: true,
    }),
  };
  for (const v of Object.values(verdict)) place(scene, v, 0, 1.55, 0.3);

  // A pool of message balls. Each carries its token when it has one.
  const pool = Array.from({ length: POOL }, () => {
    const mat = flat(colors.muted.clone(), { emissive: colors.muted.clone(), emissiveIntensity: 0.6 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), mat);
    const tags = TOKENS.map((tok) => place(ball, ctx.label(String(tok), { size: 0.2, bold: true, background: colors.panel }), 0, 0.33, 0));
    ball.visible = false;
    scene.add(ball);
    return { ball, mat, tags, target: new THREE.Vector3(), live: false };
  });

  const color = (m: Msg) =>
    m.kind === "ask" ? colors.muted : m.kind === "reject" ? colors.bad : m.kind === "grant" ? tint[m.to as Client] : tint[m.from as Client];

  let view: LeaseView | null = null;

  return {
    update(v) {
      view = v;
      const { run, t: now } = v;

      run.msgs.forEach((msg, i) => {
        const slot = pool[i]!;
        const k = (now - msg.sent) / (msg.arrives - msg.sent);
        const live = k >= 0 && k <= 1;
        if (live) {
          const from = anchor(msg.from, msg.to);
          const to = anchor(msg.to, msg.from);
          slot.target.lerpVectors(from, to, k);
          slot.target.y += Math.sin(Math.PI * k) * 0.35;
          if (!slot.live) slot.ball.position.copy(slot.target);
          slot.mat.color.copy(color(msg));
          slot.mat.emissive.copy(color(msg));
          slot.tags.forEach((tag, j) => (tag.visible = msg.token === TOKENS[j]));
        }
        slot.live = live;
        slot.ball.visible = live;
      });
      for (let i = run.msgs.length; i < POOL; i++) pool[i]!.ball.visible = pool[i]!.live = false;

      const lease = leaseAt(run, now);
      barTarget = lease ? (lease.to - now) / LEASE_S : 0;
      if (lease) {
        barMat.color.copy(tint[lease.holder]);
        barMat.emissive.copy(tint[lease.holder]);
      }
      lockMat.emissive.copy(colors.accent2);
      lockMat.emissiveIntensity = lease ? 0.25 : 0;

      for (const c of ["c1", "c2"] as const) {
        const holds = believesAt(run, c, now);
        const stale = holds && lease?.holder !== c && now >= run.leases.find((l) => l.holder === c)!.to;
        coins[c].group.visible = holds;
        coins[c].stale.visible = stale;
        coins[c].mat.color.copy(stale ? colors.bad : tint[c]);
      }

      const frozen = frozenAt(run, now);
      iceTarget = frozen ? 0.42 : 0;
      pausedLabel.visible = frozen;

      const stored = storedAt(run, now);
      slabs.forEach((s, i) => {
        const w = stored[i];
        s.mesh.visible = !!w;
        if (w) s.mat.color.copy(tint[w.by]);
      });
      const rejected = run.writes.find((w) => !w.accepted && w.at <= now);
      const corruptNow = run.corrupted && stored.length === run.writes.length && stored.length > 1;
      verdict.corrupt.visible = corruptNow;
      verdict.reject.visible = !!rejected;
      if (corruptNow) slabs.forEach((s) => s.mat.color.lerp(colors.bad, 0.55));

      fenceTarget = run.fencing ? 1 : 0;
      const flash = rejected && now - rejected.at < 1.2;
      fenceMat.color.copy(flash ? colors.bad : colors.accent);
      fenceMat.emissive.copy(flash ? colors.bad : colors.accent);
      fenceMat.emissiveIntensity = flash ? 0.7 : 0.2;
    },
    tick(dt, elapsed) {
      fitBox(ctx, target, HALF_W, HALF_H);
      if (!view) return;
      const k = easeK(ctx, dt, 12);
      for (const slot of pool) if (slot.live) slot.ball.position.lerp(slot.target, k);
      bar.scale.x = Math.max(0.001, approach(bar.scale.x, barTarget, k));
      bar.position.x = -0.8 * (1 - bar.scale.x);
      iceMat.opacity = approach(iceMat.opacity, iceTarget, k);
      ice.visible = iceMat.opacity > 0.01;
      fenceNow = approach(fenceNow, fenceTarget, k);
      for (let i = 0; i < FENCE_POSTS; i++) {
        const a = (i / FENCE_POSTS) * Math.PI * 2;
        post.makeScale(1, Math.max(0.001, fenceNow), 1).setPosition(Math.cos(a) * FENCE_R, 0.375 * fenceNow, Math.sin(a) * FENCE_R * 0.8);
        fence.setMatrixAt(i, post);
      }
      fence.instanceMatrix.needsUpdate = true;
      fence.visible = fenceNow > 0.01;
      if (!ctx.reduced) lock.rotation.y = Math.sin(elapsed * 0.8) * 0.12;
    },
  };
}
