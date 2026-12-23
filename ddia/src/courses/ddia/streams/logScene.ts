import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { frameBox } from "./frame";
import { CONSUMER_IDS, PARTITIONS, RETAIN, type ConsumerId, type GroupState } from "./group";

export type LogView = { readonly state: GroupState; readonly selected: ConsumerId | null };

const SLOT = 0.5;
const ROW_Z = [-1.8, 0, 1.8];
const LEFT = -(RETAIN * SLOT) / 2 - 0.6;
const POOL = RETAIN + 2;
const PRODUCER = new THREE.Vector3(LEFT + RETAIN * SLOT + 1.5, 0.5, 0);
const SEAT_Z = 4.3;
const SEAT_X: Record<ConsumerId, number> = { A: -3.6, B: -1.4, C: 0.8, D: 3 };
/** Half the width and height of the scene as the camera sees it, kept in frame at every aspect ratio. */
const HALF_W = 6.2;
const HALF_H = 4.3;
const EASE = 7;

/** x of the left edge of the slot that holds `offset`. */
const edge = (offset: number, start: number) => LEFT + (offset - start) * SLOT;

type Seat = {
  body: THREE.Mesh;
  label: THREE.Sprite | null;
  text: string;
  /** 1 while in the group, 0 when out; the body scales toward it. */
  scale: number;
  goal: number;
  /** Counts down from 1 after a crash, tinting the body red. */
  hurt: number;
};

export function buildLog(ctx: SceneContext): SceneHandle<LogView> {
  const { colors, scene } = ctx;
  const ownColor: Record<ConsumerId, THREE.Color> = { A: colors.accent, B: colors.accent2, C: colors.electron, D: colors.good };

  const mat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
  const readMat = mat(colors.muted.clone().lerp(colors.panel2, 0.55));
  const twiceMat = mat(colors.warn, { emissive: colors.warn, emissiveIntensity: 0.25 });
  const looseMat = mat(colors.muted);
  const unreadMat = {} as Record<ConsumerId, THREE.MeshStandardMaterial>;
  for (const id of CONSUMER_IDS) unreadMat[id] = mat(ownColor[id]);

  const block = new THREE.BoxGeometry(SLOT * 0.84, 0.34, 1);
  const rows = ROW_Z.map((z, p) => {
    const track = new THREE.Mesh(new THREE.BoxGeometry(RETAIN * SLOT + 0.3, 0.08, 1.3), mat(colors.panel));
    track.position.set(LEFT + (RETAIN * SLOT) / 2, -0.04, z);
    scene.add(track);
    const name = ctx.label(`P${p}`, { size: 0.42, bold: true, background: colors.panel });
    name.position.set(LEFT - 0.65, 0.3, z);
    scene.add(name);
    const meshes = Array.from({ length: POOL }, () => {
      const m = new THREE.Mesh(block, readMat);
      m.visible = false;
      scene.add(m);
      return m;
    });
    const commit = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.8, 1.4), new THREE.MeshBasicMaterial({ color: colors.text }));
    commit.position.set(LEFT, 0.4, z);
    scene.add(commit);
    const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 20), mat(colors.accent));
    pointer.rotation.x = Math.PI;
    pointer.position.set(LEFT, 0.95, z);
    scene.add(pointer);
    return { z, meshes, offsets: Array<number>(POOL).fill(-1), targets: meshes.map(() => new THREE.Vector3()), commit, commitX: LEFT, pointer, pointerX: LEFT };
  });

  const producer = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1.2), mat(colors.panel2));
  producer.position.copy(PRODUCER);
  scene.add(producer);
  const producerLabel = ctx.label(ctx.t({ en: "Producer", ja: "プロデューサ" }), { size: 0.4, background: colors.panel });
  producerLabel.position.set(PRODUCER.x, 1.5, PRODUCER.z);
  scene.add(producerLabel);
  let producerPulse = 0;

  const groupLabel = ctx.label(ctx.t({ en: "Consumer group", ja: "コンシューマグループ" }), { size: 0.32, color: colors.muted });
  groupLabel.position.set((SEAT_X.A + SEAT_X.D) / 2, 0.15, SEAT_Z + 1.2);
  scene.add(groupLabel);

  const ball = new THREE.SphereGeometry(0.42, 28, 18);
  const seats = {} as Record<ConsumerId, Seat>;
  for (const id of CONSUMER_IDS) {
    const body = new THREE.Mesh(ball, mat(ownColor[id].clone()));
    body.position.set(SEAT_X[id], 0.45, SEAT_Z);
    body.userData.pick = id;
    body.scale.setScalar(0);
    scene.add(body);
    seats[id] = { body, label: null, text: "", scale: 0, goal: 0, hurt: 0 };
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 40), new THREE.MeshBasicMaterial({ color: colors.text }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.03;
  ring.visible = false;
  scene.add(ring);

  const tethers = new THREE.LineSegments(
    new THREE.BufferGeometry()
      .setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(PARTITIONS * 6), 3))
      .setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(PARTITIONS * 6), 3)),
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 }),
  );
  tethers.frustumCulled = false;
  scene.add(tethers);

  const seatText: Record<"slow" | "idle", Bi> = { slow: { en: "slow", ja: "遅い" }, idle: { en: "idle", ja: "待機中" } };
  let view: LogView | null = null;
  let snap = true;

  const relabel = (id: ConsumerId, text: string) => {
    const seat = seats[id];
    if (seat.text === text) return;
    if (seat.label) {
      scene.remove(seat.label);
      seat.label.material.map?.dispose();
      seat.label.material.dispose();
    }
    seat.text = text;
    seat.label = ctx.label(text, { size: 0.4, bold: true, background: colors.panel });
    seat.label.position.set(SEAT_X[id], 1.3, SEAT_Z);
    scene.add(seat.label);
  };

  return {
    update(v) {
      const prev = view;
      view = v;
      const { state } = v;
      if (prev && state.tick !== prev.state.tick) producerPulse = 1;

      state.partitions.forEach((p, i) => {
        const row = rows[i]!;
        const owner = state.owner[i] ?? null;
        const twice = new Set(p.twice);
        for (let k = 0; k < POOL; k++) row.meshes[k]!.visible = false;
        for (let o = p.start; o < p.end; o++) {
          const k = o % POOL;
          const m = row.meshes[k]!;
          const target = row.targets[k]!.set(edge(o, p.start) + SLOT / 2, 0.17, row.z);
          if (row.offsets[k] !== o) {
            row.offsets[k] = o;
            m.position.copy(snap || ctx.reduced ? target : PRODUCER);
          }
          m.visible = true;
          m.material = twice.has(o) ? twiceMat : o < p.position ? readMat : owner ? unreadMat[owner] : looseMat;
        }
        row.commitX = edge(p.committed, p.start);
        row.pointerX = edge(p.position, p.start);
        row.pointer.visible = owner !== null;
        if (owner) (row.pointer.material as THREE.MeshStandardMaterial).color.copy(ownColor[owner]);
      });

      for (const id of CONSUMER_IDS) {
        const seat = seats[id];
        const member = state.members.find((m) => m.id === id);
        const was = prev?.state.members.some((m) => m.id === id) ?? false;
        seat.goal = member ? 1 : 0;
        if (was && !member) seat.hurt = 1;
        if (member) {
          const idle = !state.owner.includes(id);
          relabel(id, idle ? `${id} · ${ctx.t(seatText.idle)}` : member.speed === "slow" ? `${id} · ${ctx.t(seatText.slow)}` : id);
        }
        if (seat.label) seat.label.visible = !!member;
      }
      const sel = v.selected && state.members.some((m) => m.id === v.selected) ? v.selected : null;
      ring.visible = sel !== null;
      if (sel) ring.position.set(SEAT_X[sel], 0.03, SEAT_Z);

      if (snap || ctx.reduced) {
        for (const row of rows) {
          row.commit.position.x = row.commitX;
          row.pointer.position.x = row.pointerX;
          row.meshes.forEach((m, k) => m.position.copy(row.targets[k]!));
        }
        for (const seat of Object.values(seats)) {
          seat.scale = seat.goal;
          seat.hurt = 0;
        }
      }
      snap = false;
    },

    tick(dt) {
      frameBox(ctx.camera, ctx.controls.target, HALF_W, HALF_H);
      if (!view) return;
      const a = ctx.reduced ? 1 : 1 - Math.exp(-dt * EASE);
      for (const row of rows) {
        row.meshes.forEach((m, k) => m.visible && m.position.lerp(row.targets[k]!, a));
        row.commit.position.x += (row.commitX - row.commit.position.x) * a;
        row.pointer.position.x += (row.pointerX - row.pointer.position.x) * a;
      }

      producerPulse = ctx.reduced ? 0 : Math.max(0, producerPulse - dt * 3);
      producer.scale.setScalar(1 + producerPulse * 0.12);

      for (const id of CONSUMER_IDS) {
        const seat = seats[id];
        seat.scale += (seat.goal - seat.scale) * (ctx.reduced ? 1 : 1 - Math.exp(-dt * (seat.goal ? 8 : 3)));
        seat.hurt = ctx.reduced ? 0 : Math.max(0, seat.hurt - dt * 1.5);
        seat.body.scale.setScalar(Math.max(0.001, seat.scale));
        seat.body.visible = seat.scale > 0.01;
        (seat.body.material as THREE.MeshStandardMaterial).color.copy(ownColor[id]).lerp(colors.bad, seat.hurt);
      }

      const pos = tethers.geometry.getAttribute("position") as THREE.BufferAttribute;
      const col = tethers.geometry.getAttribute("color") as THREE.BufferAttribute;
      view.state.owner.forEach((owner, i) => {
        const row = rows[i]!;
        const from = owner ? seats[owner].body.position : row.pointer.position;
        const c = owner ? ownColor[owner] : colors.muted;
        pos.setXYZ(i * 2, from.x, from.y + 0.2, from.z - 0.3);
        pos.setXYZ(i * 2 + 1, row.pointer.position.x, row.pointer.position.y + 0.2, row.z);
        col.setXYZ(i * 2, c.r, c.g, c.b);
        col.setXYZ(i * 2 + 1, c.r, c.g, c.b);
        if (!owner) {
          pos.setXYZ(i * 2, 0, -99, 0);
          pos.setXYZ(i * 2 + 1, 0, -99, 0);
        }
      });
      pos.needsUpdate = true;
      col.needsUpdate = true;
    },
  };
}
