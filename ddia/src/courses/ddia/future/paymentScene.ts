import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { AMOUNT, LEG, LOST_AT, START_BALANCE, TICK_MS, frameAt, lostNow, opId, recentOutcome, type Phone, type Scenario } from "./payment";
import type { Layout } from "./sceneBox";

export type PaymentState = { readonly scenario: Scenario; readonly tick: number };

const PHONE = new THREE.Vector3(-3.9, 0, 0);
const SERVER = new THREE.Vector3(-1.0, 0, 0);
const DB = new THREE.Vector3(1.6, 0, 0);
const PAYER = new THREE.Vector3(2.95, 0, 0.3);
const PAYEE = new THREE.Vector3(4.15, 0, 0.3);
const COIN_H = 0.07;
const PER_COLUMN = AMOUNT;
const COLUMN_GAP = 0.46;

/**
 * Camera for each layout. The scene is one row. Wide looks at it from the front.
 * Tall looks down the row from the shop's end, so the phone sits at the top and the coins at the bottom.
 */
export const PAYMENT_VIEW = {
  wide: { position: [-0.05, 2.3, 3.4], target: [-0.05, 0.7, 0.3], fit: 1.95 },
  tall: { position: [3.6, 4.4, 0], target: [0.55, 0.5, -0.1], fit: 3.45 },
} as const satisfies Record<Layout, { position: readonly [number, number, number]; target: readonly [number, number, number]; fit: number }>;

/** Width ÷ height of the canvas for each layout. */
export const PAYMENT_RATIO: Readonly<Record<Layout, number>> = { wide: 2.7, tall: 0.8 };

/** How high the phone's and the database's messages float in the wide layout. */
const ABOVE = 2.05;

const HOPS = [PHONE.clone().setY(1.25), SERVER.clone().setY(1.45), DB.clone().setY(1.15)];

/** A point on the way from the phone (0) through the server (0.5) to the database (1). */
function along(k: number): THREE.Vector3 {
  const seg = k < 0.5 ? 0 : 1;
  const local = (k - seg * 0.5) * 2;
  const p = HOPS[seg]!.clone().lerp(HOPS[seg + 1]!, local);
  return p.setY(p.y + Math.sin(Math.PI * local) * 0.55);
}

/** Where coin `slot` of a stack sits: columns of $11 in a two-by-two block. */
function stackSpot(base: THREE.Vector3, slot: number): THREE.Vector3 {
  const col = Math.floor(slot / PER_COLUMN);
  const row = slot % PER_COLUMN;
  return base.clone().add(new THREE.Vector3(((col % 2) - 0.5) * COLUMN_GAP, COIN_H / 2 + row * COIN_H, (Math.floor(col / 2) - 0.5) * COLUMN_GAP));
}

export const buildPayment = (layout: Layout) => (ctx: SceneContext) => build(ctx, layout);

function build(ctx: SceneContext, layout: Layout): SceneHandle<PaymentState> {
  const { scene, colors, reduced, t } = ctx;
  const tall = layout === "tall";
  const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.55, metalness: 0.05, ...extra });

  // Labels draw on top of the meshes, so nothing in the scene cuts them off.
  // A phone shows the scene smaller, so its labels are drawn larger.
  const big = tall ? 1.4 : 1;
  const label = (text: string, at: THREE.Vector3, size = 0.26, background = colors.panel, color?: THREE.Color) => {
    const s = ctx.label(text, { size: size * big, background, color, bold: color !== undefined });
    s.material.depthTest = false;
    s.renderOrder = 10;
    s.position.copy(at);
    scene.add(s);
    return s;
  };
  // Names go in front of each thing in the wide layout and to its left in the tall one.
  // What a thing says goes above it in the wide layout and to its right in the tall one.
  const nameLabel = (text: string, p: THREE.Vector3, dz: number, size?: number) => {
    if (!tall) return label(text, p.clone().add(new THREE.Vector3(0, 0, dz)), size);
    const s = label(text, p.clone().add(new THREE.Vector3(0, 0.15, 0.6)), size);
    s.center.set(1, 0.5);
    return s;
  };
  const sayLabel = (text: string, p: THREE.Vector3, background: THREE.Color, color?: THREE.Color) => {
    if (!tall) return label(text, p.clone().setY(ABOVE), 0.26, background, color);
    const s = label(text, new THREE.Vector3(p.x, 0.6, p.z - 0.65), 0.26, background, color);
    s.center.set(0, 0.5);
    return s;
  };

  // Phone, app server and database, joined by a cable.
  // The phone faces the camera: toward +z when wide, toward +x when tall.
  const handset = new THREE.Group();
  handset.position.copy(PHONE).setY(0.6);
  if (tall) handset.rotation.y = Math.PI / 2;
  scene.add(handset);
  handset.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.1, 0.1), flat(colors.text)));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ color: colors.panel2.clone() }));
  screen.position.z = 0.052;
  handset.add(screen);
  const server = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.9), flat(colors.muted));
  server.position.copy(SERVER).setY(0.65);
  scene.add(server);
  const db = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1, 40), flat(colors.muted.clone().lerp(colors.text, 0.45)));
  db.position.copy(DB).setY(0.5);
  scene.add(db);
  const path = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(Array.from({ length: 41 }, (_, i) => along(i / 40))),
    new THREE.LineDashedMaterial({ color: colors.muted.clone(), dashSize: 0.15, gapSize: 0.1 }),
  );
  path.computeLineDistances();
  scene.add(path);

  nameLabel(t({ en: "Phone", ja: "スマートフォン" }), PHONE, 0.55);
  nameLabel(t({ en: "App server", ja: "アプリサーバー" }), SERVER, 0.75);
  nameLabel(t({ en: "Database", ja: "データベース" }), DB, 0.75);
  nameLabel(t({ en: "You", ja: "あなた" }), PAYER, 0.65, 0.24);
  nameLabel(t({ en: "Shop", ja: "お店" }), PAYEE, 0.65, 0.24);

  const phoneText: Record<Phone, THREE.Sprite> = {
    idle: sayLabel(t({ en: "Pay $11", ja: "$11を払う" }), PHONE, colors.panel),
    waiting: sayLabel(t({ en: "Waiting…", ja: "待っています…" }), PHONE, colors.panel),
    timedOut: sayLabel(t({ en: "No reply", ja: "応答なし" }), PHONE, colors.warn, colors.bg),
    paid: sayLabel(t({ en: "Paid ✓", ja: "支払い完了 ✓" }), PHONE, colors.good, colors.bg),
  };
  const dbText = {
    applied: sayLabel(t({ en: "Moved $11", ja: "$11を移した" }), DB, colors.good, colors.bg),
    // The tall layout has less room to the right of the database, so the longer messages wrap there.
    duplicate: sayLabel(
      t(tall ? { en: "Seen this ID:\nskip", ja: "同じID：\n何もしない" } : { en: "Seen this ID: skip", ja: "同じID：何もしない" }),
      DB,
      colors.accent,
      colors.bg,
    ),
    rejected: sayLabel(t(tall ? { en: "Not enough\nmoney", ja: "残高が\n足りない" } : { en: "Not enough money", ja: "残高が足りない" }), DB, colors.bad, colors.bg),
  };
  const lostMark = sayLabel(t({ en: "✕ reply lost", ja: "✕ 応答が消えた" }), along(1 - LOST_AT), colors.bad, colors.bg);

  // Packets: up to four in flight, each a glowing ball with an optional ID tag.
  const ballGeom = new THREE.SphereGeometry(0.16, 20, 14);
  const balls = Array.from({ length: 4 }, () => {
    const mat = new THREE.MeshBasicMaterial({ color: colors.electron.clone() });
    const mesh = new THREE.Mesh(ballGeom, mat);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, mat };
  });
  const tags = new Map<string, THREE.Sprite>();
  const tag = (id: string) => {
    let s = tags.get(id);
    if (!s) {
      s = ctx.label(`ID ${id}`, { size: 0.2 * big, background: colors.accent, color: colors.bg, bold: true });
      s.material.depthTest = false;
      s.renderOrder = 11;
      scene.add(s);
      tags.set(id, s);
    }
    return s;
  };

  // Coins: $1 each. Coin k belongs to the shop while k < payee, otherwise to you.
  const coinGeom = new THREE.CylinderGeometry(0.19, 0.19, COIN_H * 0.8, 28);
  const coins = new THREE.InstancedMesh(coinGeom, flat(colors.warn, { metalness: 0.6, roughness: 0.35 }), START_BALANCE);
  coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(coins);
  const coin = Array.from({ length: START_BALANCE }, () => ({ from: new THREE.Vector3(), to: new THREE.Vector3(), k: 1, delay: 0 }));
  const spot = (k: number, payee: number) => (k < payee ? stackSpot(PAYEE, k) : stackSpot(PAYER, START_BALANCE - 1 - k));
  let payeeNow = 0;
  coin.forEach((c, k) => {
    c.to.copy(spot(k, 0));
    c.from.copy(c.to);
  });
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const placeCoins = () => {
    coin.forEach((c, k) => {
      const e = THREE.MathUtils.smoothstep(c.k, 0, 1);
      const p = c.from.clone().lerp(c.to, e);
      p.y += Math.sin(Math.PI * e) * 1.2;
      coins.setMatrixAt(k, m4.compose(p, q, one));
    });
    coins.instanceMatrix.needsUpdate = true;
  };
  placeCoins();

  let state: PaymentState | null = null;
  let since = 0;
  let lastTick = -1;

  const placeBalls = (frac: number) => {
    if (!state) return;
    const now = state.tick + frac;
    const f = frameAt(state.scenario, state.tick);
    for (const tg of tags.values()) tg.visible = false;
    balls.forEach((b, i) => {
      const fl = f.flights[i];
      b.mesh.visible = !!fl;
      if (!fl) return;
      const a = state!.scenario.attempts[fl.attempt]!;
      const local = Math.min(1, (now - (fl.leg === "request" ? a.start : a.start + LEG)) / LEG);
      const k = fl.leg === "request" ? local : 1 - local;
      b.mesh.position.copy(along(k));
      b.mat.color.copy(fl.lost ? colors.bad : fl.leg === "request" ? colors.electron : colors.good);
      if (state!.scenario.useId) {
        const s = tag(opId(a.payment));
        s.visible = true;
        s.position.copy(b.mesh.position).setY(b.mesh.position.y + 0.42);
      }
    });
  };

  return {
    update(s) {
      state = s;
      if (s.tick !== lastTick) {
        lastTick = s.tick;
        since = 0;
      }
      const f = frameAt(s.scenario, s.tick);
      for (const [k, sprite] of Object.entries(phoneText)) sprite.visible = k === f.phone;
      const outcome = recentOutcome(s.scenario, s.tick);
      for (const [k, sprite] of Object.entries(dbText)) sprite.visible = k === outcome;
      lostMark.visible = lostNow(s.scenario, s.tick);
      (screen.material as THREE.MeshBasicMaterial).color.copy(
        f.phone === "paid" ? colors.good : f.phone === "timedOut" ? colors.warn : f.phone === "waiting" ? colors.electron : colors.panel2,
      );

      const payee = f.ledger.payee;
      if (payee !== payeeNow) {
        coin.forEach((c, k) => {
          const to = spot(k, payee);
          if (to.distanceToSquared(c.to) < 1e-6) return;
          const e = THREE.MathUtils.smoothstep(c.k, 0, 1);
          c.from.copy(c.from.clone().lerp(c.to, e));
          c.to.copy(to);
          c.k = 0;
          c.delay = Math.abs(k - Math.min(payee, payeeNow)) * 0.05;
        });
        payeeNow = payee;
        if (reduced) coin.forEach((c) => (c.k = 1));
        placeCoins();
      }
      placeBalls(0);
    },
    tick(dt) {
      since += dt;
      if (reduced) return;
      let moving = false;
      for (const c of coin) {
        if (c.k >= 1) continue;
        if (c.delay > 0) c.delay -= dt;
        else c.k = Math.min(1, c.k + dt * 1.6);
        moving = true;
      }
      if (moving) placeCoins();
      placeBalls(Math.min(1, (since * 1000) / TICK_MS));
    },
  };
}
