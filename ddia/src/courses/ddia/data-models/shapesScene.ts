import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import type { Bi } from "../../../i18n";
import { boxFit } from "../storage/kit";
import { ENTRIES, ORG, ORGS, PEOPLE, PERSON, PLACE, PLACES, type PersonId, type PlaceId } from "./data";
import { EDGES, MODELS, ROWS, TABLES, edgeId, type ItemId, type ModelId, type Table } from "./models";

export type ShapesView = {
  readonly model: ModelId;
  /** The latest query. A new `id` replays its steps. */
  readonly run: { readonly id: number; readonly steps: readonly ItemId[]; readonly people: readonly PersonId[] } | null;
};

const STEP = 0.28;
const ROW_PITCH = 0.44;

/** 0: untouched, 1: read by the query, 2: part of the answer. */
type Lit = { meshes: THREE.Mesh[]; lines: THREE.Line[]; glow: number; state: 0 | 1 | 2 };

const WORDS = {
  jobs: { en: "jobs", ja: "職歴" },
  studied: { en: "studied", ja: "学歴" },
  born: { en: "born", ja: "生まれ" },
  lives: { en: "lives", ja: "住まい" },
} satisfies Record<string, Bi>;

const TABLE_AT: Record<Table, { x: number; z: number }> = {
  people: { x: -3.9, z: -2.7 },
  jobs: { x: -3.9, z: -0.5 },
  studies: { x: 0, z: -2.7 },
  orgs: { x: 0, z: -0.5 },
  places: { x: 3.9, z: -2.7 },
};

const PLACE_LEVEL: Record<PlaceId, number> = { idaho: 0, beaune: 0, london: 0, osaka: 0, usa: 1, france: 1, uk: 1, japan: 1, namerica: 2, europe: 2, asia: 2 };
const PLACE_Z: Record<PlaceId, number> = { osaka: -2.6, japan: -2.6, asia: -2.6, idaho: -1, usa: -1, namerica: -1, london: 0.8, uk: 0.8, europe: 1.6, beaune: 2.4, france: 2.4 };
const ORG_Z = { kyodai: -2.6, acme: -1.3, globex: 0, hill: 1.3, bistro: 2.6 } as const;
const PERSON_Z: Record<PersonId, number> = { mei: -2.2, lucy: 0, alain: 2.2 };

function vertexAt(id: string): THREE.Vector3 {
  if (PERSON.has(id as PersonId)) return new THREE.Vector3(-0.6, 0.6, PERSON_Z[id as PersonId]);
  if (ORG.has(id as keyof typeof ORG_Z)) return new THREE.Vector3(-4, 0.6, ORG_Z[id as keyof typeof ORG_Z]);
  const level = PLACE_LEVEL[id as PlaceId];
  return new THREE.Vector3(2 + level * 1.65, 0.6 + level * 0.8, PLACE_Z[id as PlaceId]);
}

/** Tables of rows, stacks of document cards, or a web of vertices: the same facts in three shapes. */
export function buildShapes(ctx: SceneContext): SceneHandle<ShapesView> {
  const { colors, scene, t } = ctx;
  const name = (b: Bi) => t(b);
  // The floor, as seen from the camera's height. A box lets the camera come closer on wide screens than a sphere.
  const fit = boxFit(ctx, 1.04);
  fit.set(6.6, 3.1);
  const items = new Map<ItemId, Lit>();
  const groups = Object.fromEntries(MODELS.map((m) => [m, new THREE.Group()])) as Record<ModelId, THREE.Group>;
  for (const g of Object.values(groups)) scene.add(g);
  const presence: Record<ModelId, number> = { relational: 0, document: 0, graph: 0 };
  const base = new Map<THREE.Mesh | THREE.Line, THREE.Color>();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(13, 0.1, 7.4), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.95 }));
  floor.position.y = -0.05;
  scene.add(floor);

  const remember = (id: ItemId, mesh?: THREE.Mesh, line?: THREE.Line) => {
    const lit = items.get(id) ?? { meshes: [], lines: [], glow: 0, state: 0 };
    if (mesh) lit.meshes.push(mesh);
    if (line) lit.lines.push(line);
    items.set(id, lit);
  };
  const solid = (color: THREE.Color) => new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.55 });
  const label = (text: string, size: number, at: THREE.Vector3, group: THREE.Group, bg = colors.panel2) => {
    const s = ctx.label(text, { size, background: bg });
    s.position.copy(at);
    group.add(s);
    return s;
  };

  // Relational: five tables, one slab per row.
  const rowGeom = new THREE.BoxGeometry(3.3, 0.14, 0.36);
  const rowText = (table: Table, key: string): string => {
    if (table === "people") {
      const p = PERSON.get(key as PersonId)!;
      return `${name(p.name)} · ${name(PLACE.get(p.bornIn)!.name)} · ${name(PLACE.get(p.livesIn)!.name)}`;
    }
    if (table === "orgs") return name(ORG.get(key as keyof typeof ORG_Z)!.name);
    if (table === "places") {
      const p = PLACE.get(key as PlaceId)!;
      return p.within ? `${name(p.name)} → ${name(PLACE.get(p.within)!.name)}` : name(p.name);
    }
    const e = ENTRIES[Number(key)]!;
    return `${name(PERSON.get(e.person)!.name)} → ${name(ORG.get(e.org)!.name)}`;
  };
  for (const table of TABLES) {
    const at = TABLE_AT[table];
    label(table, 0.27, new THREE.Vector3(at.x, 0.3, at.z - 0.65), groups.relational, colors.accent2);
    ROWS[table].forEach((key, i) => {
      const mesh = new THREE.Mesh(rowGeom, solid(colors.off));
      mesh.position.set(at.x, 0.07, at.z + i * ROW_PITCH);
      groups.relational.add(mesh);
      remember(`rel:${table}:${key}`, mesh);
      label(rowText(table, key), 0.19, new THREE.Vector3(at.x, 0.3, at.z + i * ROW_PITCH), groups.relational, colors.bg);
    });
  }

  // Documents: a tall card per person with everything on it, and a small card per place.
  const card = new THREE.BoxGeometry(2.3, 2.5, 0.16);
  PEOPLE.forEach((p, i) => {
    const mesh = new THREE.Mesh(card, solid(colors.off));
    const x = -4.6 + i * 2.6;
    mesh.position.set(x, 1.25, -0.6);
    groups.document.add(mesh);
    remember(`doc:${p.id}`, mesh);
    const jobs = ENTRIES.filter((e) => e.person === p.id && e.role === "job").map((e) => name(ORG.get(e.org)!.name));
    const studies = ENTRIES.filter((e) => e.person === p.id && e.role === "study").map((e) => name(ORG.get(e.org)!.name));
    const colon = t({ en: ": ", ja: "：" });
    const comma = t({ en: ", ", ja: "、" });
    const text = [
      name(p.name),
      t(WORDS.jobs) + colon + jobs.join(comma),
      t(WORDS.studied) + colon + studies.join(comma),
      t(WORDS.born) + colon + name(PLACE.get(p.bornIn)!.name),
      t(WORDS.lives) + colon + name(PLACE.get(p.livesIn)!.name),
    ].join("\n");
    label(text, 0.2, new THREE.Vector3(x, 1.3, -0.4), groups.document, colors.bg);
  });
  const small = new THREE.BoxGeometry(1.15, 0.62, 0.1);
  PLACES.forEach((p, i) => {
    const mesh = new THREE.Mesh(small, solid(colors.off));
    const x = 3.25 + (i % 3) * 1.25;
    const z = -2.6 + Math.floor(i / 3) * 1.45;
    mesh.position.set(x, 0.31, z);
    groups.document.add(mesh);
    remember(`doc:${p.id}`, mesh);
    const text = p.within ? `${name(p.name)}\n→ ${name(PLACE.get(p.within)!.name)}` : name(p.name);
    label(text, 0.15, new THREE.Vector3(x, 0.36, z + 0.08), groups.document, colors.bg);
  });

  // Graph: a sphere per person, org and place, and a line per edge.
  const ball = new THREE.SphereGeometry(0.24, 20, 14);
  const kindColor = (id: string) => (PERSON.has(id as PersonId) ? colors.warn : ORG.has(id as keyof typeof ORG_Z) ? colors.electron : colors.good);
  for (const v of [...PEOPLE.map((p) => p.id), ...ORGS.map((o) => o.id), ...PLACES.map((p) => p.id)]) {
    const mesh = new THREE.Mesh(ball, solid(kindColor(v).clone().lerp(colors.off, 0.45)));
    mesh.position.copy(vertexAt(v));
    groups.graph.add(mesh);
    remember(`v:${v}`, mesh);
    const n = PERSON.get(v as PersonId)?.name ?? ORG.get(v as keyof typeof ORG_Z)?.name ?? PLACE.get(v as PlaceId)!.name;
    label(name(n), 0.22, vertexAt(v).add(new THREE.Vector3(0, 0.45, 0)), groups.graph);
  }
  for (const e of EDGES) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([vertexAt(e.from), vertexAt(e.to)]),
      new THREE.LineBasicMaterial({ color: colors.line.clone(), transparent: true, opacity: 0.9 }),
    );
    groups.graph.add(line);
    remember(edgeId(e), undefined, line);
  }

  scene.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) base.set(o, o.material.color.clone());
    if (o instanceof THREE.Line && o.material instanceof THREE.LineBasicMaterial) base.set(o, o.material.color.clone());
  });

  let model: ModelId | null = null;
  let runId = -1;
  let queue: { item: ItemId; at: number }[] = [];
  let clock = 0;
  let answer: readonly PersonId[] = [];
  let answerAt = Infinity;

  const paint = (lit: Lit, color: THREE.Color, k: number) => {
    for (const m of lit.meshes) {
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.copy(base.get(m)!).lerp(color, k);
      mat.emissive.copy(color).multiplyScalar(k * 0.35);
    }
    for (const l of lit.lines) (l.material as THREE.LineBasicMaterial).color.copy(base.get(l)!).lerp(color, k);
  };
  const show = (lit: Lit) => paint(lit, lit.state === 2 ? colors.good : colors.accent, lit.state > 0 ? 0.55 + lit.glow * 0.45 : lit.glow);
  const resetAll = () => {
    for (const lit of items.values()) {
      lit.glow = 0;
      lit.state = 0;
      show(lit);
    }
  };
  const answerIds = () =>
    answer.flatMap((p) => [`rel:people:${p}`, `doc:${p}`, `v:${p}`]).map((id) => items.get(id)).filter((x): x is Lit => !!x);

  return {
    update(view) {
      if (view.model !== model) {
        model = view.model;
        if (ctx.reduced) for (const m of MODELS) presence[m] = m === model ? 1 : 0;
        resetAll();
        queue = [];
        answer = [];
      }
      if (!view.run || view.run.id === runId) return;
      runId = view.run.id;
      resetAll();
      clock = 0;
      queue = view.run.steps.map((item, i) => ({ item, at: i * STEP }));
      answer = view.run.people;
      answerAt = view.run.steps.length * STEP + 0.2;
      if (ctx.reduced) {
        for (const q of queue) {
          const lit = items.get(q.item);
          if (lit) lit.state = 1;
        }
        for (const lit of answerIds()) lit.state = 2;
        for (const lit of items.values()) show(lit);
        queue = [];
        answerAt = Infinity;
      }
    },
    tick(dt) {
      fit.tick(dt);
      for (const m of MODELS) {
        const goal = m === model ? 1 : 0;
        presence[m] += (goal - presence[m]) * Math.min(1, dt * 6);
        if (Math.abs(goal - presence[m]) < 0.002) presence[m] = goal;
        const g = groups[m];
        g.visible = presence[m] > 0.01;
        g.scale.set(1, Math.max(0.001, presence[m]), 1);
        g.position.y = (presence[m] - 1) * 0.6;
      }
      if (ctx.reduced) return;
      clock += dt;
      while (queue.length && queue[0]!.at <= clock) {
        const lit = items.get(queue.shift()!.item);
        if (lit) {
          lit.glow = 1;
          lit.state = Math.max(lit.state, 1) as 1 | 2;
        }
      }
      if (clock >= answerAt) {
        for (const lit of answerIds()) (lit.state = 2), (lit.glow = 1);
        answerAt = Infinity;
      }
      for (const lit of items.values()) {
        if (lit.state === 0 && lit.glow === 0) continue;
        lit.glow = Math.max(0, lit.glow - dt * 1.8);
        show(lit);
      }
    },
  };
}
