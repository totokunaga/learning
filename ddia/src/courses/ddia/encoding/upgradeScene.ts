import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { approach, boxFit, labelCache } from "../storage/kit";
import { BAD, SERVERS, type Change, type Outcome, type Snapshot, type StoredRecord } from "./upgrade";

export type UpgradeView = { readonly change: Change; readonly snapshot: Snapshot };

const SERVER_X = (i: number) => (i - (SERVERS - 1) / 2) * 2.1;
const SERVER_Y = 2.5;
const RECORD_Y = 0.35;
const RECORD_X = (id: number) => ((id - 1) % 8 - 3.5) * 0.62;
const FLIGHT = 0.7;

/** The short note that pops up over a server. `change` decides which field the note names. */
export function badge(change: Change, outcome: Outcome): Bi {
  const field = change === "changeTag" ? "favoriteNumber" : "photoURL";
  switch (outcome) {
    case "ok":
      return { en: "OK", ja: "成功" };
    case "ignored":
      return { en: `skipped ${field}`, ja: `${field}を読み飛ばした` };
    case "default":
      return { en: `${field} = null`, ja: `${field}に既定値null` };
    case "kept":
      return { en: `kept ${field}`, ja: `${field}を残した` };
    case "lost":
      return { en: `${field} lost`, ja: `${field}が消えた` };
    case "missing":
      return { en: `no ${field}`, ja: `${field}が見えない` };
    case "error":
      return { en: `error: no ${field}`, ja: `エラー：${field}がない` };
    case "gone":
      return { en: `${field} gone`, ja: `${field}はもうない` };
  }
}

type Server = { box: THREE.Mesh; material: THREE.MeshStandardMaterial; version: THREE.Sprite | null; flash: number; flashColor: THREE.Color };
type Rec = { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial; label: THREE.Sprite; size: number };

/** Four servers above one database. Each request flies between a server and a record, and its outcome pops up. */
export function buildUpgrade(ctx: SceneContext): SceneHandle<UpgradeView> {
  const { colors, scene, t } = ctx;
  const fit = boxFit(ctx, 1.05);
  fit.set(4.3, 2.45);
  const small = labelCache(ctx, 0.26);
  const tag = (bg: THREE.Color) => labelCache(ctx, 0.3, bg, colors.bg);
  const versionTag = { 1: tag(colors.electron), 2: tag(colors.accent2) } as const;
  const goodNote = tag(colors.good);
  const badNote = tag(colors.bad);

  const db = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.36, 48), new THREE.MeshStandardMaterial({ color: colors.panel2, roughness: 0.8 }));
  db.scale.z = 0.32;
  db.position.set(0, RECORD_Y - 0.4, 0);
  scene.add(db);
  const dbLabel = ctx.label(t({ en: "database", ja: "データベース" }), { size: 0.26, color: colors.muted });
  dbLabel.position.set(0, RECORD_Y - 0.95, 0.6);
  scene.add(dbLabel);

  const servers: Server[] = Array.from({ length: SERVERS }, (_, i) => {
    const material = new THREE.MeshStandardMaterial({ color: colors.panel2.clone(), roughness: 0.6 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.5), material);
    box.position.set(SERVER_X(i), SERVER_Y, 0);
    const name = small(t({ en: `server ${"ABCD"[i]}`, ja: `サーバー${"ABCD"[i]}` }));
    name.position.set(SERVER_X(i), SERVER_Y + 0.58, 0);
    scene.add(box, name);
    return { box, material, version: null, flash: 0, flashColor: colors.good.clone() };
  });

  const recordGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
  const records = new Map<number, Rec>();
  const packet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: colors.text, emissive: colors.text, emissiveIntensity: 0.3 }));
  packet.visible = false;
  scene.add(packet);
  let note: THREE.Sprite | null = null;
  let noteLife = 0;
  let flight: { path: THREE.Vector3[]; at: number; server: number; outcome: Outcome } | null = null;
  let lastIndex = -1;
  let change: Change | null = null;

  const recordColor = (r: StoredRecord) => (r.damaged ? colors.bad : r.photo || r.numberTag === 4 ? colors.accent2 : colors.electron);
  const recordPos = (id: number) => new THREE.Vector3(RECORD_X(id), RECORD_Y, id > 8 ? -0.6 : 0);
  const serverPos = (i: number) => new THREE.Vector3(SERVER_X(i), SERVER_Y - 0.4, 0);

  const land = (server: number, outcome: Outcome) => {
    const s = servers[server]!;
    const bad = BAD.has(outcome);
    s.flash = 1;
    s.flashColor.copy(bad ? colors.bad : colors.good);
    if (note) scene.remove(note);
    note = (bad ? badNote : goodNote)(t(badge(change!, outcome)));
    // Keep a long note inside the frame instead of centering it over an edge server.
    const room = 4.2 - note.scale.x / 2;
    note.position.set(THREE.MathUtils.clamp(SERVER_X(server), -room, room), SERVER_Y + 1.05, 0.2);
    scene.add(note);
    noteLife = 2.4;
  };

  return {
    update(view) {
      const snap = view.snapshot;
      const reset = view.change !== change || (snap.last?.index ?? -1) < lastIndex;
      change = view.change;
      servers.forEach((s, i) => {
        const v = snap.versions[i]!;
        if (s.version) scene.remove(s.version);
        s.version = versionTag[v](`v${v}`);
        s.version.position.set(SERVER_X(i), SERVER_Y, 0.3);
        scene.add(s.version);
        s.material.color.copy(v === 2 ? colors.accent2 : colors.electron).lerp(colors.panel2, 0.55);
      });
      for (const r of snap.records) {
        let rec = records.get(r.id);
        if (!rec) {
          const material = new THREE.MeshStandardMaterial({ color: recordColor(r).clone(), roughness: 0.5 });
          const mesh = new THREE.Mesh(recordGeo, material);
          mesh.position.copy(recordPos(r.id));
          const label = small(String(r.id));
          scene.add(mesh, label);
          rec = { mesh, material, label, size: ctx.reduced || reset ? 1 : 0.01 };
          records.set(r.id, rec);
        }
        rec.material.color.copy(recordColor(r));
      }
      for (const [id, rec] of records)
        if (!snap.records.some((r) => r.id === id)) {
          scene.remove(rec.mesh, rec.label);
          rec.material.dispose();
          records.delete(id);
        }
      const last = snap.last;
      if (reset) {
        flight = null;
        packet.visible = false;
        if (note) scene.remove(note);
        note = null;
      }
      if (last && last.index !== lastIndex && !reset) {
        const s = serverPos(last.server);
        const r = recordPos(last.record).add(new THREE.Vector3(0, 0.3, 0));
        const path = last.kind === "write" ? [s, r] : last.kind === "read" ? [r, s] : [r, s, r];
        if (ctx.reduced) land(last.server, last.outcome);
        else flight = { path, at: 0, server: last.server, outcome: last.outcome };
      }
      lastIndex = last?.index ?? -1;
    },
    tick(dt) {
      fit.tick(dt);
      if (flight) {
        flight.at += dt / FLIGHT;
        const legs = flight.path.length - 1;
        const leg = Math.min(legs - 1, Math.floor(flight.at));
        const k = Math.min(1, flight.at - leg);
        const a = flight.path[leg]!;
        const b = flight.path[leg + 1]!;
        packet.visible = true;
        packet.position.lerpVectors(a, b, k);
        packet.position.y += Math.sin(k * Math.PI) * 0.5;
        // The outcome is known when the data reaches the reading server, or when a write lands.
        if (flight.at >= legs) {
          land(flight.server, flight.outcome);
          flight = null;
          packet.visible = false;
        }
      }
      for (const s of servers) {
        s.flash = ctx.reduced ? s.flash : Math.max(0, s.flash - dt * 0.8);
        s.material.emissive.copy(s.flashColor).multiplyScalar(s.flash * 0.6);
      }
      if (note && !ctx.reduced) {
        noteLife -= dt;
        if (noteLife <= 0) {
          scene.remove(note);
          note = null;
        }
      }
      for (const [id, rec] of records) {
        rec.size = ctx.reduced ? 1 : rec.size + (1 - rec.size) * Math.min(1, dt * 6);
        rec.mesh.scale.setScalar(rec.size);
        approach(rec.mesh.position, recordPos(id), dt, ctx.reduced);
        rec.label.position.copy(rec.mesh.position).add(new THREE.Vector3(0, 0.45, 0));
      }
    },
  };
}
