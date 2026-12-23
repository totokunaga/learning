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
type Lit = { meshes: THREE.Mesh[]; lines: THREE.Line[]; labels: THREE.Sprite[]; glow: number; state: 0 | 1 | 2 };

const WORDS = {
  jobs: { en: "jobs", ja: "職歴" },
  studied: { en: "studied", ja: "学歴" },
  born: { en: "born", ja: "生まれ" },
  lives: { en: "lives", ja: "住まい" },
} satisfies Record<string, Bi>;

/**
 * A wide canvas shows the three shapes side by side. A narrower one, such as a phone's, gets a layout about half as
 * wide and a camera that looks down more steeply, so the camera comes closer and the labels stay readable.
 */
type Layout = "wide" | "narrow";
const NARROW_BELOW = 1.4;
type At = readonly [x: number, y: number, z: number];

/** The half-width and half-height the camera keeps in frame, the floor's width and depth, and the camera's tilt. */
const FRAME: Record<Layout, { halfW: number; halfH: number; floorW: number; floorD: number; tilt: number | null }> = {
  wide: { halfW: 6.6, halfH: 3.1, floorW: 13, floorD: 7.4, tilt: null },
  narrow: { halfW: 3, halfH: 4.3, floorW: 7, floorD: 9.6, tilt: THREE.MathUtils.degToRad(62) },
};

/** Where each table's first row sits. Narrow screens get two columns: people, jobs and orgs, then studies and places. */
const TABLE_AT: Record<Layout, Record<Table, { x: number; z: number }>> = {
  wide: {
    people: { x: -3.9, z: -2.2 },
    jobs: { x: -3.9, z: 0 },
    studies: { x: 0, z: -2.2 },
    orgs: { x: 0, z: 0 },
    places: { x: 3.9, z: -2.2 },
  },
  narrow: {
    people: { x: -1.45, z: -3.5 },
    jobs: { x: -1.45, z: -1.28 },
    orgs: { x: -1.45, z: 1.38 },
    studies: { x: 1.45, z: -3.5 },
    places: { x: 1.45, z: -1.28 },
  },
};
const ROW_WIDTH: Record<Layout, number> = { wide: 3.3, narrow: 2.7 };

/** A card and its label. `h` is the card's height when it stands and its depth when it lies flat. */
type Card = { readonly at: (i: number) => At; readonly w: number; readonly h: number; readonly flat: boolean; readonly text: number };
/** Person cards stand in a row on wide screens. On narrow ones they lie flat in a column, so no card hides another. */
const PERSON_CARD: Record<Layout, Card> = {
  wide: { at: (i) => [-4.3 + i * 2.55, 0, -0.6], w: 2.3, h: 2.5, flat: false, text: 0.2 },
  narrow: { at: (i) => [0, 0, -3.9 + i * 1.75], w: 3.5, h: 1.6, flat: true, text: 0.2 },
};
/** Place cards form a grid 3 wide, to the right of the people or in front of them. */
const PLACE_CARD: Record<Layout, Card> = {
  wide: { at: (i) => [3.25 + (i % 3) * 1.25, 0, -2.6 + Math.floor(i / 3) * 1.45], w: 1.15, h: 0.62, flat: false, text: 0.15 },
  narrow: { at: (i) => [-1.75 + (i % 3) * 1.75, 0, 1.1 + Math.floor(i / 3) * 0.7], w: 1.6, h: 0.6, flat: true, text: 0.18 },
};

/**
 * A label of `lines` lines for card `i`. It floats above a flat card. In front of a standing card it sits forward and
 * higher, because a label turns to face the camera and the card would hide its top half.
 */
function cardLabelAt(c: Card, i: number, lines: number): At {
  const [x, , z] = c.at(i);
  const half = lines * c.text * 0.7;
  return c.flat ? [x, half * 0.7 + 0.1, z] : [x, c.h / 2 + half * 0.9, z + half + 0.1];
}

const PLACE_LEVEL: Record<PlaceId, number> = { idaho: 0, beaune: 0, london: 0, osaka: 0, usa: 1, france: 1, uk: 1, japan: 1, namerica: 2, europe: 2, asia: 2 };
const PLACE_Z: Record<PlaceId, number> = { osaka: -2.6, japan: -2.6, asia: -2.6, idaho: -1, usa: -1, namerica: -1, london: 0.8, uk: 0.8, europe: 1.6, beaune: 2.4, france: 2.4 };
const ORG_Z = { kyodai: -2.6, acme: -1.3, globex: 0, hill: 1.3, bistro: 2.6 } as const;
const PERSON_Z: Record<PersonId, number> = { mei: -2.2, lucy: 0, alain: 2.2 };

/**
 * Wide: orgs on the left, people in the middle, places climbing to the right. Narrow: places climbing toward the
 * back, people in the middle, and orgs in front in two staggered rows, so their names do not overlap.
 */
function vertexAt(id: string, layout: Layout): THREE.Vector3 {
  const wide = layout === "wide";
  if (PERSON.has(id as PersonId)) {
    const z = PERSON_Z[id as PersonId];
    return wide ? new THREE.Vector3(-1.2, 0.6, z - 0.1) : new THREE.Vector3(z, 0.6, 0.4);
  }
  if (ORG.has(id as keyof typeof ORG_Z)) {
    const z = ORG_Z[id as keyof typeof ORG_Z];
    return wide ? new THREE.Vector3(-4.4, 0.6, z - 0.1) : new THREE.Vector3(z * 0.75, 0.6, Math.round(z / 1.3) % 2 ? 2.3 : 3.1);
  }
  const level = PLACE_LEVEL[id as PlaceId];
  const z = PLACE_Z[id as PlaceId];
  return wide ? new THREE.Vector3(1.2 + level * 1.55, 0.6 + level * 0.7, z - 0.1) : new THREE.Vector3(z, 0.6 + level * 0.6, -1.2 - level * 1.2);
}

/** Tables of rows, stacks of document cards, or a web of vertices: the same facts in three shapes. */
export function buildShapes(ctx: SceneContext): SceneHandle<ShapesView> {
  const { colors, scene, t } = ctx;
  const name = (b: Bi) => t(b);
  // The floor, as seen from the camera's height. A box lets the camera come closer on wide screens than a sphere.
  const fit = boxFit(ctx, 1.04);
  const home = ctx.camera.position.clone().sub(ctx.controls.target);
  /** Each object's place for a layout. `tick` runs them all when the canvas crosses NARROW_BELOW. */
  const arrange: ((layout: Layout) => void)[] = [];
  const items = new Map<ItemId, Lit>();
  const groups = Object.fromEntries(MODELS.map((m) => [m, new THREE.Group()])) as Record<ModelId, THREE.Group>;
  for (const g of Object.values(groups)) scene.add(g);
  const presence: Record<ModelId, number> = { relational: 0, document: 0, graph: 0 };
  const base = new Map<THREE.Mesh | THREE.Line, THREE.Color>();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshStandardMaterial({ color: colors.panel, roughness: 0.95 }));
  floor.position.y = -0.05;
  scene.add(floor);
  arrange.push((l) => floor.scale.set(FRAME[l].floorW, 1, FRAME[l].floorD));

  const remember = (id: ItemId, ...parts: (THREE.Mesh | THREE.Line | THREE.Sprite)[]) => {
    const lit = items.get(id) ?? { meshes: [], lines: [], labels: [], glow: 0, state: 0 };
    for (const o of parts) {
      if (o instanceof THREE.Sprite) lit.labels.push(o);
      else if (o instanceof THREE.Line) lit.lines.push(o);
      else lit.meshes.push(o);
    }
    items.set(id, lit);
  };
  const solid = (color: THREE.Color) => new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.55 });
  const label = (text: string, size: (l: Layout) => number, at: (l: Layout) => At, group: THREE.Group, bg = colors.panel2) => {
    const s = ctx.label(text, { size: 1, background: bg });
    const unit = s.scale.clone();
    group.add(s);
    arrange.push((l) => {
      s.position.set(...at(l));
      s.scale.copy(unit).multiplyScalar(size(l));
    });
    return s;
  };
  const same = (size: number) => () => size;

  // Relational: five tables, one slab per row.
  const rowGeom = new THREE.BoxGeometry(1, 0.14, 0.36);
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
    const at = (l: Layout) => TABLE_AT[l][table];
    label(table, same(0.27), (l) => [at(l).x, 0.3, at(l).z - 0.65], groups.relational, colors.accent2);
    ROWS[table].forEach((key, i) => {
      const mesh = new THREE.Mesh(rowGeom, solid(colors.off));
      arrange.push((l) => {
        mesh.position.set(at(l).x, 0.07, at(l).z + i * ROW_PITCH);
        mesh.scale.x = ROW_WIDTH[l];
      });
      groups.relational.add(mesh);
      remember(
        `rel:${table}:${key}`,
        mesh,
        label(rowText(table, key), same(0.19), (l) => [at(l).x, 0.3, at(l).z + i * ROW_PITCH], groups.relational, colors.bg),
      );
    });
  }

  // Documents: a tall card per person with everything on it, and a small card per place.
  const card = (c: Record<Layout, Card>, i: number, thick: number, lines: number, text: string) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, thick), solid(colors.off));
    arrange.push((l) => {
      const { at, w, h, flat } = c[l];
      const [x, , z] = at(i);
      mesh.scale.set(w, h, 1);
      mesh.rotation.x = flat ? -Math.PI / 2 : 0;
      mesh.position.set(x, flat ? thick / 2 : h / 2, z);
    });
    groups.document.add(mesh);
    return [mesh, label(text, (l) => c[l].text, (l) => cardLabelAt(c[l], i, lines), groups.document, colors.bg)] as const;
  };
  const colon = t({ en: ": ", ja: "：" });
  const comma = t({ en: ", ", ja: "、" });
  PEOPLE.forEach((p, i) => {
    const jobs = ENTRIES.filter((e) => e.person === p.id && e.role === "job").map((e) => name(ORG.get(e.org)!.name));
    const studies = ENTRIES.filter((e) => e.person === p.id && e.role === "study").map((e) => name(ORG.get(e.org)!.name));
    const lines = [
      name(p.name),
      t(WORDS.jobs) + colon + jobs.join(comma),
      t(WORDS.studied) + colon + studies.join(comma),
      t(WORDS.born) + colon + name(PLACE.get(p.bornIn)!.name),
      t(WORDS.lives) + colon + name(PLACE.get(p.livesIn)!.name),
    ];
    remember(`doc:${p.id}`, ...card(PERSON_CARD, i, 0.16, lines.length, lines.join("\n")));
  });
  PLACES.forEach((p, i) => {
    const lines = p.within ? [name(p.name), `→ ${name(PLACE.get(p.within)!.name)}`] : [name(p.name)];
    remember(`doc:${p.id}`, ...card(PLACE_CARD, i, 0.1, lines.length, lines.join("\n")));
  });

  // Graph: a sphere per person, org and place, and a line per edge.
  const ball = new THREE.SphereGeometry(0.24, 20, 14);
  // The narrow camera looks down steeply, so a name moves back as well as up to clear its sphere on screen.
  const above: Record<Layout, THREE.Vector3> = { wide: new THREE.Vector3(0, 0.45, 0), narrow: new THREE.Vector3(0, 0.3, -0.45) };
  const kindColor = (id: string) => (PERSON.has(id as PersonId) ? colors.warn : ORG.has(id as keyof typeof ORG_Z) ? colors.electron : colors.good);
  for (const v of [...PEOPLE.map((p) => p.id), ...ORGS.map((o) => o.id), ...PLACES.map((p) => p.id)]) {
    const mesh = new THREE.Mesh(ball, solid(kindColor(v).clone().lerp(colors.off, 0.45)));
    arrange.push((l) => mesh.position.copy(vertexAt(v, l)));
    groups.graph.add(mesh);
    const n = PERSON.get(v as PersonId)?.name ?? ORG.get(v as keyof typeof ORG_Z)?.name ?? PLACE.get(v as PlaceId)!.name;
    remember(`v:${v}`, mesh, label(name(n), (l) => (l === "wide" ? 0.22 : 0.2), (l) => vertexAt(v, l).add(above[l]).toArray(), groups.graph));
  }
  for (const e of EDGES) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([vertexAt(e.from, "wide"), vertexAt(e.to, "wide")]),
      new THREE.LineBasicMaterial({ color: colors.line.clone(), transparent: true, opacity: 0.9 }),
    );
    arrange.push((l) => line.geometry.setFromPoints([vertexAt(e.from, l), vertexAt(e.to, l)]).computeBoundingSphere());
    groups.graph.add(line);
    remember(edgeId(e), line);
  }

  scene.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) base.set(o, o.material.color.clone());
    if (o instanceof THREE.Line && o.material instanceof THREE.LineBasicMaterial) base.set(o, o.material.color.clone());
  });

  let layout: Layout | null = null;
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
    // A label can cover most of its row or card, so it takes on the color too.
    for (const s of lit.labels) s.material.color.setRGB(1, 1, 1).lerp(color, k * 0.7);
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
      const want: Layout = ctx.camera.aspect < NARROW_BELOW ? "narrow" : "wide";
      if (want !== layout) {
        layout = want;
        for (const place of arrange) place(layout);
        const { halfW, halfH, tilt } = FRAME[layout];
        fit.set(halfW, halfH);
        const dir = tilt === null ? home.clone() : new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt));
        ctx.camera.position.copy(ctx.controls.target).add(dir.setLength(home.length()));
      }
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
