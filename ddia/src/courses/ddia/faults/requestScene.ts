import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { bStateAt, positionAt, type BState, type Packet, type Trace } from "./request";
import { approach, easeK, fitBox, flat, packet, place, server, setLed } from "./props";

export type RequestView = { readonly trace: Trace; readonly ms: number; readonly hideTruth: boolean };

const A_X = -3.0;
const B_X = 3.0;
const WIRE_END = 2.38;
const LANE_Y = { request: 0.78, reply: 0.38 } as const;
const QUEUE = 6;
const QUEUE_GAP = 0.3;
const DIAL = 20;
const DIAL_R = 0.5;
const DIAL_Y = 2.35;
const BURST_MS = 220;
/** The camera looks here and keeps this half-width and half-height in view. */
export const REQUEST_TARGET = [0, 1.25, 0] as const;
const HALF_W = 4.3;
const HALF_H = 2.45;

/** Where a packet is on its lane, from its sender's end of the wire to the receiver's. */
const laneX = (kind: Packet["kind"], along: number) => (kind === "request" ? -1 : 1) * WIRE_END * (1 - 2 * along);

/** The waiting segment a packet is in at `ms`, as the fraction of the wait still to go. */
function waitLeft(p: Packet, ms: number): number | null {
  for (let i = 1; i < p.keys.length; i++) {
    const [t0, a0] = p.keys[i - 1]!;
    const [t1, a1] = p.keys[i]!;
    if (a0 === a1 && t1 > t0 && ms >= t0 && ms < t1) return (t1 - ms) / (t1 - t0);
  }
  return null;
}

export function buildRequestScene(ctx: SceneContext): SceneHandle<RequestView> {
  const { scene, colors, t, controls } = ctx;
  controls.minPolarAngle = 0.95;
  controls.maxPolarAngle = 1.6;
  controls.minAzimuthAngle = -0.6;
  controls.maxAzimuthAngle = 0.6;

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.1, 2.4), flat(colors.panel.clone().lerp(colors.line, 0.4)));
  floor.position.y = -0.05;
  scene.add(floor);

  const a = server(ctx, 1.2, 1.6, 1.0);
  a.group.position.x = A_X;
  const b = server(ctx, 1.2, 1.6, 1.0);
  b.group.position.x = B_X;
  scene.add(a.group, b.group);
  const bBody = b.body.color.clone();

  const big = { size: 0.5, bold: true } as const;
  place(scene, ctx.label("A", big), A_X, -0.2, 1.3);
  place(scene, ctx.label("B", big), B_X, -0.2, 1.3);

  // Two wires, one per direction, through a switch in the middle.
  const wireMat = flat(colors.line.clone().lerp(colors.muted, 0.3));
  for (const y of Object.values(LANE_Y)) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, WIRE_END * 2, 12), wireMat);
    wire.rotation.z = Math.PI / 2;
    wire.position.y = y;
    scene.add(wire);
  }
  const sw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.9), flat(colors.panel.clone().lerp(colors.muted, 0.25)));
  sw.position.y = 0.58;
  scene.add(sw);
  const portGeo = new THREE.BoxGeometry(0.1, 0.07, 0.02);
  const portMat = flat(colors.good, { emissive: colors.good.clone(), emissiveIntensity: 0.6 });
  for (let i = 0; i < 6; i++) {
    const port = new THREE.Mesh(portGeo, portMat);
    port.position.set(-0.4 + i * 0.16, 0.36, 0.46);
    scene.add(port);
  }
  place(scene, ctx.label(t({ en: "switch", ja: "スイッチ" }), { size: 0.3, color: colors.muted }), 0, -0.2, 1.3);

  // Other people's packets waiting in the switch's queue, one row per lane.
  const queue = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 14, 10), flat(colors.muted.clone().lerp(colors.text, 0.4)), QUEUE * 2);
  scene.add(queue);
  const queueTarget = { request: 0, reply: 0 };
  const queueNow = { request: 0, reply: 0 };

  const packets = {
    request: packet(colors.accent),
    reply: packet(colors.accent2),
  };
  const bursts = {
    request: new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: colors.bad, transparent: true, depthWrite: false }),
    ),
    reply: new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: colors.bad, transparent: true, depthWrite: false }),
    ),
  };
  const lostLabel = {
    request: ctx.label(t({ en: "lost", ja: "消えた" }), { size: 0.26, background: colors.bad, color: colors.bg, bold: true }),
    reply: ctx.label(t({ en: "lost", ja: "消えた" }), { size: 0.26, background: colors.bad, color: colors.bg, bold: true }),
  };
  const px = { request: 0, reply: 0 };
  const shown = { request: false, reply: false };
  const target = new THREE.Vector3(...REQUEST_TARGET);
  for (const k of ["request", "reply"] as const) {
    packets[k].position.y = LANE_Y[k];
    scene.add(packets[k], bursts[k]);
    place(scene, lostLabel[k], 0, LANE_Y.request + 0.45, 0.5);
  }

  // A's countdown: one segment per twentieth of the timeout.
  const dialGroup = new THREE.Group();
  dialGroup.position.set(A_X, DIAL_Y, 0);
  scene.add(dialGroup);
  // White, so each instance shows exactly its own color.
  const dial = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.22, 0.06), flat(new THREE.Color(0xffffff)), DIAL);
  const m = new THREE.Matrix4();
  for (let i = 0; i < DIAL; i++) {
    const ang = Math.PI / 2 - (i / DIAL) * Math.PI * 2;
    m.makeRotationZ(ang - Math.PI / 2).setPosition(Math.cos(ang) * DIAL_R, Math.sin(ang) * DIAL_R, 0);
    dial.setMatrixAt(i, m);
    dial.setColorAt(i, colors.off);
  }
  dialGroup.add(dial);
  const aLabels = {
    waiting: ctx.label(t({ en: "waiting", ja: "待っている" }), { size: 0.27, background: colors.panel }),
    reply: ctx.label(t({ en: "got a reply", ja: "返事が来た" }), { size: 0.27, background: colors.good, color: colors.bg, bold: true }),
    timeout: ctx.label(t({ en: "timeout!", ja: "タイムアウト！" }), { size: 0.27, background: colors.bad, color: colors.bg, bold: true }),
  };
  for (const l of Object.values(aLabels)) place(dialGroup, l, 0, 0.86);

  const bLabels: Record<Exclude<BState, "idle">, THREE.Sprite> = {
    working: ctx.label(t({ en: "working", ja: "処理中" }), { size: 0.27, background: colors.accent, color: colors.bg, bold: true }),
    paused: ctx.label(t({ en: "paused", ja: "一時停止" }), { size: 0.27, background: colors.warn, color: colors.bg, bold: true }),
    down: ctx.label(t({ en: "crashed", ja: "落ちた" }), { size: 0.27, background: colors.bad, color: colors.bg, bold: true }),
  };
  for (const l of Object.values(bLabels)) place(scene, l, B_X, 2.0);

  // What A cannot see: the network and B, behind a curtain.
  const fogMat = new THREE.MeshBasicMaterial({ color: colors.panel2, transparent: true, opacity: 0, depthWrite: false });
  const fog = new THREE.Mesh(new THREE.BoxGeometry(5.3, 3.2, 2.7), fogMat);
  fog.position.set(1.25, 1.4, 0);
  fog.renderOrder = 2;
  scene.add(fog);
  const fogLabel = place(
    scene,
    ctx.label(t({ en: "A can't see in here", ja: "ここはAには見えない" }), { size: 0.26, color: colors.muted }),
    1.25,
    1.5,
    1.4,
  );
  fogLabel.renderOrder = 3;
  let fogTarget = 0;

  let view: RequestView | null = null;

  function paintDial(v: RequestView) {
    const { trace, ms } = v;
    const elapsed = Math.min(ms, trace.decidedAt);
    const lit = Math.floor((DIAL * elapsed) / trace.timeoutMs);
    const done = ms >= trace.decidedAt;
    for (let i = 0; i < DIAL; i++) {
      const c = done ? (trace.seen === "reply" ? (i < lit ? colors.good : colors.off) : colors.bad) : i < lit ? colors.accent2 : colors.off;
      dial.setColorAt(i, c);
    }
    dial.instanceColor!.needsUpdate = true;
    aLabels.waiting.visible = !done;
    aLabels.reply.visible = done && trace.seen === "reply";
    aLabels.timeout.visible = done && trace.seen === "timeout";
  }

  function paintB(state: BState) {
    // A crashed B turns red-gray and tips over a little.
    b.body.color.copy(state === "down" ? colors.off.clone().lerp(colors.bad, 0.4) : bBody);
    b.group.rotation.z = state === "down" ? -0.12 : 0;
    const lamp = { idle: colors.good, working: colors.accent, paused: colors.warn, down: null }[state];
    b.leds.forEach((l, i) => setLed(l, i === 0 || state === "working" ? lamp : null, colors.off));
    for (const [k, l] of Object.entries(bLabels)) l.visible = k === state;
  }

  return {
    update(v) {
      view = v;
      const { trace, ms } = v;
      paintDial(v);
      paintB(bStateAt(trace, ms));
      setLed(a.leds[0]!, colors.good, colors.off);
      setLed(a.leds[1]!, ms < trace.decidedAt ? colors.accent2 : null, colors.off);
      queueTarget.request = queueTarget.reply = 0;
      for (const k of ["request", "reply"] as const) {
        const p = trace.packets.find((q) => q.kind === k);
        const at = p ? positionAt(p, ms) : null;
        const left = p ? waitLeft(p, ms) : null;
        if (left !== null) queueTarget[k] = Math.ceil(QUEUE * left);
        const visible = at !== null && !(p!.lost && ms >= p!.keys.at(-1)![0]);
        if (at !== null) {
          const dir = k === "request" ? 1 : -1;
          px[k] = left !== null ? -dir * (0.62 + queueTarget[k] * QUEUE_GAP) : laneX(k, at);
          // A packet that just appeared starts where it is, instead of gliding in from its last run.
          if (!shown[k]) packets[k].position.x = px[k];
        }
        packets[k].visible = shown[k] = visible;
        const lostAt = p?.lost ? p.keys.at(-1)! : null;
        const since = lostAt ? ms - lostAt[0] : -1;
        bursts[k].visible = lostAt !== null && since >= 0 && since < BURST_MS && !ctx.reduced;
        // A packet that reaches a crashed B is not lost on the wire, so B's own label tells that story.
        lostLabel[k].visible = lostAt !== null && lostAt[1] < 1 && since >= 0;
        if (lostAt) {
          const x = laneX(k, lostAt[1]);
          bursts[k].position.set(x, LANE_Y[k], 0);
          lostLabel[k].position.x = x;
          const f = Math.max(0, since) / BURST_MS;
          bursts[k].scale.setScalar(1 + 2.5 * f);
          bursts[k].material.opacity = 0.8 * (1 - f);
        }
      }
      fogTarget = v.hideTruth ? 0.96 : 0;
      fogLabel.visible = v.hideTruth;
    },
    tick(dt) {
      fitBox(ctx, target, HALF_W, HALF_H);
      if (!view) return;
      const k = easeK(ctx, dt, 16);
      for (const lane of ["request", "reply"] as const) {
        packets[lane].position.x = approach(packets[lane].position.x, px[lane], k);
        queueNow[lane] = approach(queueNow[lane], queueTarget[lane], k);
      }
      for (const [li, lane] of (["request", "reply"] as const).entries()) {
        const dir = lane === "request" ? 1 : -1;
        for (let i = 0; i < QUEUE; i++) {
          const show = i < Math.round(queueNow[lane]) ? 1 : 0;
          m.makeScale(show, show, show).setPosition(-dir * (0.62 + i * QUEUE_GAP), LANE_Y[lane], 0);
          queue.setMatrixAt(li * QUEUE + i, m);
        }
      }
      queue.instanceMatrix.needsUpdate = true;
      fogMat.opacity = approach(fogMat.opacity, fogTarget, easeK(ctx, dt, 8));
      fog.visible = fogMat.opacity > 0.01;
    },
  };
}
