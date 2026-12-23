import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import type { Event, TxStatus } from "./engine";

/** 0 is the setup's first version of a row, 1 and 2 are the two transactions. */
export type Who = 0 | 1 | 2;

export type SceneVersion = { id: string; text: Bi; by: Who; pending: boolean };
export type SceneRow = {
  key: string;
  name: Bi;
  /** Oldest first. Empty while the row does not exist. */
  versions: readonly SceneVersion[];
  locks: readonly { tx: 1 | 2; mode: "S" | "X" }[];
};
export type SceneTx = { name: Bi; status: TxStatus };

export type InterleaveState = {
  /** A new scenario rebuilds the rows. */
  scenario: string;
  rows: readonly SceneRow[];
  txs: readonly [SceneTx, SceneTx];
  /** Grows with every turn, so the packets of `events` play once. */
  beat: number;
  events: readonly Event[];
};

const ROW_GAP = 1.75;
const TX_X = 2.75;
const SLAB_H = 0.3;
const SLAB_STEP = 0.4;
const LABEL_Z = 0.64;
const SHOWN = 4;
const FLY = 0.6;
const STAGGER = 0.4;

const STATUS_TEXT: Partial<Record<TxStatus, Bi>> = {
  waiting: { en: "waiting", ja: "待ち" },
  committed: { en: "committed", ja: "コミット済み" },
  aborted: { en: "aborted", ja: "アボート" },
};

type Slab = {
  group: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  label: THREE.Sprite;
  text: string;
  y: number;
  opacity: number;
  dying: boolean;
};

type RowView = {
  key: string;
  x: number;
  root: THREE.Group;
  ghost: THREE.Mesh;
  rings: Record<1 | 2, THREE.Mesh>;
  slabs: Map<string, Slab>;
};

type Packet = { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; delay: number; t: number };

const disposeSprite = (s: THREE.Sprite) => {
  s.material.map?.dispose();
  s.material.dispose();
};

export function buildInterleave(ctx: SceneContext): SceneHandle<InterleaveState> {
  const { scene, colors, t } = ctx;
  ctx.controls.minAzimuthAngle = -0.9;
  ctx.controls.maxAzimuthAngle = 0.9;
  ctx.controls.minPolarAngle = 0.5;
  ctx.controls.maxPolarAngle = 1.35;

  const tint: Record<Who, THREE.Color> = { 0: colors.off, 1: colors.accent, 2: colors.accent2 };
  const slabGeo = new THREE.BoxGeometry(1.15, SLAB_H, 1.15);
  const tileGeo = new THREE.BoxGeometry(1.4, 0.08, 1.4);
  // A thin ring is a shared lock, a thick one an exclusive lock. Each transaction has its own radius.
  const ring = (radius: number, tube: number) => new THREE.TorusGeometry(radius, tube, 8, 64);
  const ringGeo = {
    S: { 1: ring(0.86, 0.03), 2: ring(0.98, 0.03) },
    X: { 1: ring(0.86, 0.07), 2: ring(0.98, 0.07) },
  } as const;
  const packetGeo = new THREE.SphereGeometry(0.13, 20, 14);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(4, 0.18, 2.3), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.9 }));
  platform.position.y = -0.09;
  scene.add(platform);

  // The two transactions, one on each side of the database.
  const txViews = ([1, 2] as const).map((id) => {
    const root = new THREE.Group();
    root.position.set(id === 1 ? -TX_X : TX_X, 0, 0.3);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.8, 0.95),
      new THREE.MeshStandardMaterial({ color: tint[id], roughness: 0.55 }),
    );
    body.position.y = 0.4;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 48), new THREE.MeshStandardMaterial({ color: colors.warn, emissive: colors.warn, emissiveIntensity: 0.4 }));
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.04;
    halo.visible = false;
    root.add(body, halo);
    scene.add(root);
    return { root, body, halo, name: null as THREE.Sprite | null, nameText: "", status: null as THREE.Sprite | null, statusKey: "", pulse: 0, shake: 0 };
  });

  let rows: RowView[] = [];
  let scenario = "";
  let beat = -1;
  let packets: Packet[] = [];
  const packetPool: THREE.Mesh[] = [];

  const slabY = (i: number) => 0.06 + SLAB_H / 2 + i * SLAB_STEP;

  function clearRows() {
    for (const r of rows) {
      // Geometries are shared, so free only the materials and label textures.
      r.root.traverse((o) => {
        if (o instanceof THREE.Sprite) disposeSprite(o);
        else if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose();
      });
      scene.remove(r.root);
    }
    rows = [];
  }

  function buildRows(state: InterleaveState) {
    clearRows();
    const n = state.rows.length;
    rows = state.rows.map((row, i) => {
      const x = (i - (n - 1) / 2) * ROW_GAP;
      const root = new THREE.Group();
      root.position.x = x;
      const tile = new THREE.Mesh(tileGeo, new THREE.MeshStandardMaterial({ color: colors.panel2, roughness: 0.8 }));
      tile.position.y = 0.04;
      const ghost = new THREE.Mesh(
        slabGeo,
        new THREE.MeshStandardMaterial({ color: colors.line, transparent: true, opacity: 0.25, depthWrite: false }),
      );
      ghost.position.y = slabY(0);
      const name = ctx.label(t(row.name), { size: 0.24, bold: true });
      name.position.set(0, -0.36, 1.2);
      const ringOf = (id: 1 | 2) => {
        const m = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>(
          ringGeo.S[id],
          new THREE.MeshStandardMaterial({ color: tint[id], emissive: tint[id], emissiveIntensity: 0.35 }),
        );
        m.rotation.x = Math.PI / 2;
        m.position.y = 0.1;
        m.visible = false;
        return m;
      };
      const rings = { 1: ringOf(1), 2: ringOf(2) };
      root.add(tile, ghost, name, rings[1], rings[2]);
      scene.add(root);
      return { key: row.key, x, root, ghost, rings, slabs: new Map() };
    });
  }

  function makeSlab(v: SceneVersion, y: number): Slab {
    const mat = new THREE.MeshStandardMaterial({ color: tint[v.by], roughness: 0.5, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(slabGeo, mat);
    const group = new THREE.Group();
    group.add(mesh);
    const text = t(v.text);
    const label = ctx.label(text, { size: 0.24, background: colors.bg, bold: true });
    label.position.set(0, 0, LABEL_Z);
    group.add(label);
    group.position.y = ctx.reduced ? y : y + 0.7;
    return { group, mat, label, text, y, opacity: ctx.reduced ? 1 : 0, dying: false };
  }

  function setLabel(s: Slab, text: string) {
    if (s.text === text) return;
    s.group.remove(s.label);
    disposeSprite(s.label);
    s.label = ctx.label(text, { size: 0.24, background: colors.bg, bold: true });
    s.label.position.set(0, 0, LABEL_Z);
    s.group.add(s.label);
    s.text = text;
  }

  function setTx(i: 0 | 1, tx: SceneTx) {
    const v = txViews[i]!;
    const name = t(tx.name);
    if (v.nameText !== name) {
      if (v.name) v.root.remove(v.name), disposeSprite(v.name);
      v.name = ctx.label(name, { size: 0.26, bold: true, background: colors.panel });
      v.name.position.set(0, 1.12, 0);
      v.root.add(v.name);
      v.nameText = name;
    }
    const key = tx.status;
    if (v.statusKey !== key) {
      v.statusKey = key;
      if (v.status) v.root.remove(v.status), disposeSprite(v.status);
      v.status = null;
      const text = STATUS_TEXT[key];
      const color = key === "waiting" ? colors.warn : key === "committed" ? colors.good : colors.bad;
      v.halo.visible = Boolean(text);
      (v.halo.material as THREE.MeshStandardMaterial).color.copy(color);
      (v.halo.material as THREE.MeshStandardMaterial).emissive.copy(color);
      if (text) {
        v.status = ctx.label(t(text), { size: 0.22, background: color, color: colors.bg, bold: true });
        v.status.position.set(0, 1.55, 0);
        v.root.add(v.status);
      }
      if (key === "committed") v.pulse = 1;
      if (key === "aborted") v.shake = 1;
    }
  }

  const txAnchor = (id: 1 | 2) => new THREE.Vector3(id === 1 ? -TX_X : TX_X, 0.8, 0.3);
  const slabAnchor = (r: RowView, versionId: string | null) => {
    const s = versionId ? r.slabs.get(versionId) : undefined;
    const top = [...r.slabs.values()].filter((x) => !x.dying).reduce((m, x) => Math.max(m, x.y), slabY(0));
    return new THREE.Vector3(r.x, s ? s.y : top, 0);
  };

  function launch(from: THREE.Vector3, to: THREE.Vector3, color: THREE.Color, delay: number) {
    if (ctx.reduced) return;
    let mesh = packetPool.pop();
    if (!mesh) {
      mesh = new THREE.Mesh(packetGeo, new THREE.MeshStandardMaterial({ emissiveIntensity: 0.9, roughness: 0.3 }));
      scene.add(mesh);
    }
    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.color.copy(color);
    mat.emissive.copy(color);
    mesh.visible = false;
    mesh.position.copy(from);
    packets.push({ mesh, from, to, delay, t: 0 });
  }

  function play(events: readonly Event[]) {
    let k = 0;
    for (const e of events) {
      const delay = k * STAGGER;
      if (e.kind === "read" || e.kind === "write") {
        const r = rows.find((x) => x.key === e.key);
        if (!r) continue;
        const slab = slabAnchor(r, e.version);
        const color = e.kind === "read" ? (r.slabs.get(e.version)?.mat.color ?? tint[0]) : tint[e.tx as 1 | 2];
        if (e.kind === "read") launch(slab, txAnchor(e.tx as 1 | 2), color.clone(), delay);
        else launch(txAnchor(e.tx as 1 | 2), slab, color.clone(), delay);
        k++;
      } else if (e.kind === "count") {
        for (const key of e.keys) {
          const r = rows.find((x) => x.key === key);
          if (r) launch(slabAnchor(r, null), txAnchor(e.tx as 1 | 2), colors.text.clone(), delay);
        }
        k++;
      }
    }
  }

  return {
    update(state) {
      if (state.scenario !== scenario) {
        scenario = state.scenario;
        buildRows(state);
      }
      state.rows.forEach((row, i) => {
        const r = rows[i]!;
        const shown = row.versions.slice(-SHOWN);
        const ids = new Set(shown.map((v) => v.id));
        for (const [id, s] of r.slabs) if (!ids.has(id)) s.dying = true;
        shown.forEach((v, j) => {
          let s = r.slabs.get(v.id);
          if (!s || s.dying) {
            if (s) r.root.remove(s.group), disposeSprite(s.label), s.mat.dispose();
            s = makeSlab(v, slabY(j));
            r.slabs.set(v.id, s);
            r.root.add(s.group);
          }
          s.y = slabY(j);
          s.dying = false;
          s.opacity = v.pending ? 0.45 : 1;
          setLabel(s, t(v.text));
        });
        r.ghost.visible = shown.length === 0;
        for (const id of [1, 2] as const) {
          const lock = row.locks.find((l) => l.tx === id);
          r.rings[id].visible = Boolean(lock);
          if (lock) r.rings[id].geometry = ringGeo[lock.mode][id];
        }
      });
      setTx(0, state.txs[0]);
      setTx(1, state.txs[1]);
      if (state.beat !== beat) {
        const first = beat === -1;
        beat = state.beat;
        if (!first) play(state.events);
      }
    },

    tick(dt, elapsed) {
      const k = ctx.reduced ? 1 : 1 - Math.exp(-dt * 9);
      for (const r of rows)
        for (const [id, s] of r.slabs) {
          const target = s.dying ? 0 : s.opacity;
          s.group.position.y += ((s.dying ? s.y - 0.3 : s.y) - s.group.position.y) * k;
          s.mat.opacity += (target - s.mat.opacity) * k;
          s.label.material.opacity = Math.min(1, s.mat.opacity * 1.4);
          s.mat.depthWrite = s.mat.opacity > 0.9;
          if (s.dying && s.mat.opacity < 0.02) {
            r.root.remove(s.group);
            disposeSprite(s.label);
            s.mat.dispose();
            r.slabs.delete(id);
          }
        }
      for (const v of txViews) {
        v.pulse = Math.max(0, v.pulse - dt * 2.2);
        v.shake = Math.max(0, v.shake - dt * 2.5);
        const waiting = v.statusKey === "waiting" && !ctx.reduced;
        v.body.scale.setScalar(1 + 0.12 * Math.sin(v.pulse * Math.PI));
        v.body.position.x = ctx.reduced ? 0 : Math.sin(elapsed * 60) * 0.06 * v.shake;
        v.halo.scale.setScalar(waiting ? 1 + 0.08 * Math.sin(elapsed * 5) : 1);
      }
      packets = packets.filter((p) => {
        if (p.delay > 0) {
          p.delay -= dt;
          return true;
        }
        p.t += dt / FLY;
        const u = Math.min(1, p.t);
        p.mesh.visible = true;
        p.mesh.position.lerpVectors(p.from, p.to, u);
        p.mesh.position.y += Math.sin(u * Math.PI) * 0.9;
        if (u < 1) return true;
        p.mesh.visible = false;
        packetPool.push(p.mesh);
        return false;
      });
    },
  };
}
