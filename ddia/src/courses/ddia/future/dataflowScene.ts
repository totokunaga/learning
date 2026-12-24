import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { CONSUMERS, ITEMS, TARGETS, TICK_MS, analyticsView, lag, searchView, type Client, type Consumer, type Packet, type Status, type Table, type Target, type World } from "./dataflow";
import type { Layout } from "./sceneBox";

export type DataflowState = { readonly world: World; readonly selected: Consumer };

type V3 = readonly [number, number, number];

const CLIENTS: Readonly<Record<Client, V3>> = { 0: [-4.1, 0, -1.0], 1: [-4.1, 0, 1.0] };
const DB: V3 = [-2.45, 0, 0];
const STORE: Readonly<Record<Consumer, V3>> = { cache: [2.9, 0, -1.75], search: [2.9, 0, 0], analytics: [2.9, 0, 1.75] };
const POS: Readonly<Record<Target, V3>> = { db: DB, ...STORE };
const TOP: Readonly<Record<Target, number>> = { db: 0.8, cache: 0.5, search: 0.5, analytics: 0.5 };
const VISIBLE = 10;
const PITCH = 0.27;
const LOG_X0 = -1.25;
const MAX_PACKETS = 32;
const TILE = 0.26;
const TILE_GAP = 0.29;
const BAR = 0.26;

export const STORE_NAME: Readonly<Record<Target, Bi>> = {
  db: { en: "Database", ja: "データベース" },
  cache: { en: "Cache", ja: "キャッシュ" },
  search: { en: "Search index", ja: "検索インデックス" },
  analytics: { en: "Analytics", ja: "分析" },
};

const blockX = (slot: number) => LOG_X0 + slot * PITCH;
const v = (p: V3, dy = 0) => new THREE.Vector3(p[0], p[1] + dy, p[2]);

/** Camera for each layout. The tall one looks down the flow, so clients sit at the top and the derived systems at the bottom. */
export const DATAFLOW_VIEW = {
  wide: { position: [0.1, 3.4, 2.6], target: [0.1, 0.35, 0.15], fit: 2.75 },
  tall: { position: [2.2, 4.6, 0], target: [-0.3, 0.3, 0], fit: 3.75 },
} as const satisfies Record<Layout, { position: V3; target: V3; fit: number }>;

/** Width ÷ height of the canvas for each layout. */
export const DATAFLOW_RATIO: Readonly<Record<Layout, number>> = { wide: 1.9, tall: 0.85 };

export const buildDataflow = (layout: Layout) => (ctx: SceneContext) => build(ctx, layout);

function build(ctx: SceneContext, layout: Layout): SceneHandle<DataflowState> {
  const { colors, reduced, t } = ctx;
  const tall = layout === "tall";
  // Seen from the far end of the flow, +z would land on the left, so the tall layout mirrors z to keep A and the cache on the left.
  const scene = new THREE.Group();
  if (tall) scene.scale.z = -1;
  ctx.scene.add(scene);
  const statusColor = (s: Status | null) => (s === null ? colors.off : [colors.good, colors.warn, colors.bad][s]!);
  const tint: Readonly<Record<Consumer, THREE.Color>> = { cache: colors.accent, search: colors.accent2, analytics: colors.electron };
  const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.6, metalness: 0.05, ...extra });

  /** Labels draw on top of the meshes, so the floor and the boxes never cut them off. */
  const onTop = (s: THREE.Sprite) => {
    s.material.depthTest = false;
    s.renderOrder = 10;
    return s;
  };
  // A phone shows the scene smaller, so its labels are drawn larger.
  const big = tall ? 1.3 : 1;
  const labelAt = (text: string, p: THREE.Vector3, size = 0.3) => {
    const s = onTop(ctx.label(text, { size: size * big, background: colors.panel }));
    s.position.copy(p);
    scene.add(s);
    return s;
  };

  // Clients.
  const clientGeom = new THREE.BoxGeometry(0.7, 0.45, 0.55);
  for (const c of [0, 1] as const) {
    const m = new THREE.Mesh(clientGeom, flat(colors.muted));
    m.position.copy(v(CLIENTS[c], 0.22));
    scene.add(m);
    labelAt("AB"[c]!, v(CLIENTS[c], 0.25).add(new THREE.Vector3(-0.62, 0, 0)), 0.32);
  }

  // The database and the derived systems, each with a row of tiles on top.
  const dbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, TOP.db, 40), flat(colors.muted.clone().lerp(colors.text, 0.45)));
  dbMesh.position.copy(v(DB, TOP.db / 2));
  scene.add(dbMesh);
  // Wide: in front of the database. Tall: to its right, which the mirrored z puts at +z.
  const dbLabel = labelAt(t(STORE_NAME.db), v(DB, 0.1).add(new THREE.Vector3(0, 0, tall ? 0.75 : 0.95)), 0.28);
  if (tall) dbLabel.center.set(0, 0.5);

  const storeGeom = new THREE.BoxGeometry(1.0, TOP.cache, 0.92);
  const storeMats = {} as Record<Consumer, THREE.MeshStandardMaterial>;
  for (const c of CONSUMERS) {
    storeMats[c] = flat(tint[c]);
    const m = new THREE.Mesh(storeGeom, storeMats[c]);
    m.position.copy(v(STORE[c], TOP.cache / 2));
    m.userData.pick = c;
    scene.add(m);
    // Wide: left of the box, since lag notes go on its right. Tall: above it on screen, since notes go below.
    // The tall row is narrow, so the long name takes two lines there.
    const name = tall && c === "search" ? { en: "Search\nindex", ja: "検索\nインデックス" } : STORE_NAME[c];
    const label = labelAt(t(name), v(STORE[c], 0.25).add(new THREE.Vector3(tall ? -0.8 : -0.62, 0, 0)), tall ? 0.21 : 0.26);
    if (!tall) label.center.set(1, 0.5);
  }

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.86, 48), new THREE.MeshBasicMaterial({ color: colors.accent.clone(), side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  scene.add(ring);

  const tileGeom = new THREE.BoxGeometry(TILE, 0.12, TILE);
  type Tile = { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; target: THREE.Color };
  const tiles = {} as Record<Target, Tile[]>;
  for (const target of TARGETS) {
    if (target === "analytics") continue;
    tiles[target] = ITEMS.map((i) => {
      const mat = flat(colors.off);
      const mesh = new THREE.Mesh(tileGeom, mat);
      mesh.position.copy(v(POS[target], TOP[target] + 0.06)).add(new THREE.Vector3(0, 0, (i - 1) * TILE_GAP));
      scene.add(mesh);
      return { mesh, mat, target: colors.off.clone() };
    });
  }

  const barGeom = new THREE.BoxGeometry(BAR, 1, BAR);
  barGeom.translate(0, 0.5, 0);
  const bars = [0, 1, 2].map((s) => {
    const mesh = new THREE.Mesh(barGeom, flat(statusColor(s as Status)));
    mesh.position.copy(v(STORE.analytics, TOP.analytics)).add(new THREE.Vector3(0, 0, (s - 1) * TILE_GAP));
    mesh.scale.y = 0.001;
    scene.add(mesh);
    return { mesh, target: 0.001 };
  });

  // The log: one block per entry, newest on the right, and a marker per reader at its offset.
  const logGroup = new THREE.Group();
  scene.add(logGroup);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(VISIBLE * PITCH + 0.2, 0.06, 0.95), flat(colors.line));
  rail.position.set(LOG_X0 + ((VISIBLE - 1) * PITCH) / 2, 0.03, 0.22);
  logGroup.add(rail);
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.26, 0.36), flat(new THREE.Color(0xffffff)), VISIBLE);
  blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  logGroup.add(blocks);
  const logLabel = labelAt(t({ en: "Change log", ja: "変更ログ" }), new THREE.Vector3(LOG_X0 + ((VISIBLE - 1) * PITCH) / 2, 0.1, tall ? 0.85 : 1.05), 0.28);
  if (tall) logLabel.center.set(0, 0.5);
  logGroup.add(logLabel);
  const markerGeom = new THREE.ConeGeometry(0.09, 0.22, 12);
  const markers = {} as Record<Consumer, { mesh: THREE.Mesh; x: number }>;
  CONSUMERS.forEach((c, k) => {
    const mesh = new THREE.Mesh(markerGeom, flat(tint[c]));
    mesh.position.set(LOG_X0, 0.17, 0.33 + k * 0.17);
    logGroup.add(mesh);
    markers[c] = { mesh, x: LOG_X0 };
  });

  // Pipes. Which ones show depends on the mode.
  const lineMat = new THREE.LineBasicMaterial({ color: colors.muted.clone(), transparent: true, opacity: 0.55 });
  const pipe = (a: THREE.Vector3, b: THREE.Vector3) => {
    const pts = Array.from({ length: 17 }, (_, i) => {
      const k = i / 16;
      return a.clone().lerp(b, k).add(new THREE.Vector3(0, Math.sin(Math.PI * k) * 0.35, 0));
    });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    scene.add(line);
    return line;
  };
  const logEnd = new THREE.Vector3(blockX(VISIBLE - 1), 0.3, 0);
  const logPipes = [
    pipe(v(CLIENTS[0], 0.5), v(DB, 1)),
    pipe(v(CLIENTS[1], 0.5), v(DB, 1)),
    pipe(v(DB, 0.5).add(new THREE.Vector3(0.65, 0, 0)), new THREE.Vector3(LOG_X0 - 0.2, 0.2, 0)),
    ...CONSUMERS.map((c) => pipe(logEnd, v(STORE[c], TOP[c]))),
  ];
  const dualPipes = ([0, 1] as const).flatMap((cl) => TARGETS.map((tg) => pipe(v(CLIENTS[cl], 0.5), v(POS[tg], TOP[tg]))));

  // Packets in flight.
  const packets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.17, 0.17), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_PACKETS);
  packets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < MAX_PACKETS; i++) packets.setColorAt(i, colors.text);
  for (let i = 0; i < VISIBLE; i++) blocks.setColorAt(i, colors.off);
  scene.add(packets);

  // Lag and audit labels above each derived system, made on demand.
  const notes = new Map<string, THREE.Sprite>();
  const shown = {} as Record<Consumer, THREE.Sprite | null>;
  const note = (c: Consumer, text: string | null, color: THREE.Color) => {
    const key = `${c}|${text}|${color.getHexString()}`;
    const old = shown[c];
    if (old && old.userData.key === key) return;
    if (old) old.visible = false;
    if (!text) return void (shown[c] = null);
    let s = notes.get(key);
    if (!s) {
      s = onTop(ctx.label(text, { size: 0.28, background: color, color: colors.bg, bold: true }));
      s.userData.key = key;
      // Wide: just right of the box. Tall: just in front of it, which is below it on screen.
      if (tall) s.position.copy(v(STORE[c], 0.2).add(new THREE.Vector3(1.05, 0, 0)));
      else {
        s.center.set(0, 0.5);
        s.position.copy(v(STORE[c], 0.35).add(new THREE.Vector3(0.6, 0, 0)));
      }
      scene.add(s);
      notes.set(key, s);
    }
    s.visible = true;
    shown[c] = s;
  };

  let state: DataflowState | null = null;
  let sinceTick = 0;
  let lastTick = -1;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const zero = new THREE.Vector3(0, 0, 0);

  const setTiles = (target: Target, table: Table, lit?: readonly boolean[]) =>
    tiles[target].forEach((tile, i) => tile.target.copy(lit ? (lit[i] ? colors.good : colors.off) : statusColor(table[i]!)));

  const packetPath = (w: World, p: Packet): [THREE.Vector3, THREE.Vector3] => {
    const to = v(POS[p.to], TOP[p.to]);
    if (p.from !== "log") return [v(CLIENTS[p.from], 0.5), to];
    const index = w.log.findIndex((e) => e.id === p.write.id);
    const first = Math.max(0, w.log.length - VISIBLE);
    return [new THREE.Vector3(blockX(Math.max(0, index - first)), 0.3, 0), to];
  };

  const placePackets = (frac: number) => {
    if (!state) return;
    const w = state.world;
    const list = w.packets.slice(0, MAX_PACKETS);
    list.forEach((p, i) => {
      const [a, b] = packetPath(w, p);
      const k = THREE.MathUtils.clamp((w.tick + frac - p.sent) / (p.arrive - p.sent), 0, 1);
      const pos = a.lerp(b, k).add(new THREE.Vector3(0, Math.sin(Math.PI * k) * 0.35, 0));
      packets.setMatrixAt(i, m4.compose(pos, q, one));
      packets.setColorAt(i, statusColor(p.write.status));
    });
    for (let i = list.length; i < MAX_PACKETS; i++) packets.setMatrixAt(i, m4.compose(zero, q, new THREE.Vector3(0, 0, 0)));
    packets.count = MAX_PACKETS;
    packets.instanceMatrix.needsUpdate = true;
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
  };

  const snap = () => {
    for (const target of Object.keys(tiles) as Target[]) for (const tile of tiles[target]) tile.mat.color.copy(tile.target);
    for (const b of bars) b.mesh.scale.y = b.target;
    for (const c of CONSUMERS) markers[c].mesh.position.x = markers[c].x;
  };

  return {
    update(s) {
      state = s;
      const w = s.world;
      if (w.tick !== lastTick) {
        lastTick = w.tick;
        sinceTick = 0;
      }
      const log = w.mode === "log";
      logGroup.visible = log;
      for (const l of logPipes) l.visible = log;
      for (const l of dualPipes) l.visible = !log;

      setTiles("db", w.db);
      setTiles("cache", w.stores.cache.table);
      setTiles("search", w.stores.search.table, searchView(w.stores.search.table));
      analyticsView(w.stores.analytics.table).forEach((n, i) => (bars[i]!.target = Math.max(0.001, n * 0.32)));

      const first = Math.max(0, w.log.length - VISIBLE);
      const entries = w.log.slice(first);
      for (let i = 0; i < VISIBLE; i++) {
        const e = entries[i];
        blocks.setMatrixAt(i, m4.compose(new THREE.Vector3(blockX(i), 0.19, 0), q, e ? one : zero));
        blocks.setColorAt(i, statusColor(e ? e.status : null));
      }
      blocks.instanceMatrix.needsUpdate = true;
      if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
      for (const c of CONSUMERS) markers[c].x = blockX(THREE.MathUtils.clamp(w.stores[c].offset - first, 0, VISIBLE)) - PITCH / 2;

      ring.position.x = STORE[s.selected][0];
      ring.position.z = STORE[s.selected][2];

      for (const c of CONSUMERS) {
        const behind = lag(w, c);
        const found = w.audit?.[c];
        if (found !== undefined) note(c, found === 0 ? "✓" : `✗ ${found}`, found === 0 ? colors.good : colors.bad);
        else if (w.stores[c].paused) note(c, t({ en: "empty", ja: "空っぽ" }), colors.muted);
        else if (behind > 0) note(c, t({ en: `${behind} behind`, ja: `${behind}件遅れ` }), colors.warn);
        else note(c, null, colors.muted);
      }
      placePackets(0);
      if (reduced) snap();
    },
    tick(dt) {
      sinceTick += dt;
      const ease = 1 - Math.exp(-dt * 10);
      if (reduced) return;
      for (const target of Object.keys(tiles) as Target[]) for (const tile of tiles[target]) tile.mat.color.lerp(tile.target, ease);
      for (const b of bars) b.mesh.scale.y += (b.target - b.mesh.scale.y) * ease;
      for (const c of CONSUMERS) markers[c].mesh.position.x += (markers[c].x - markers[c].mesh.position.x) * ease;
      placePackets(Math.min(1, (sinceTick * 1000) / TICK_MS));
    },
  };
}
