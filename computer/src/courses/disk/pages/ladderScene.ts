import {
  Box3,
  BoxGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";

/** The rungs of the size ladder that have a picture, by their index in the ladder. The cell, rung 0, shows inside the page. */
export const LEVELS = ["page", "block", "plane", "die", "package"] as const;
export type LevelId = (typeof LEVELS)[number];
export const FIRST_RUNG = 1;

export type LadderState = { readonly rung: number };
export type LadderLabel = `${LevelId}${"Self" | "Child"}`;
export type LadderModel = SceneModel<LadderState, LadderLabel>;

/**
 * Each step from a page up to a package, drawn schematically and not to scale: far fewer cells, layers, and blocks
 * than a real chip. Every level is scaled to about the same size, and each one marks the level below it.
 * Moving between levels zooms around that mark. x runs along the word lines, y is up, and z runs across the blocks.
 */
const FIT = { w: 6, h: 2.6, d: 5 };
const CELLS = { count: 8, pitch: 0.75, r: 0.18 };
const STRIP = { thick: 0.22, depth: 0.8 };
const BLOCK = { layers: 6, pitch: 0.42, poke: 0.25 };
const PLANE = { blocks: 8, gap: 1, marked: 7 };
const DIE = { planes: 4, gap: 1, margin: 1, thick: 0.5, flatten: 0.25, marked: 1 };
const PACKAGE = { dies: 8, thick: 0.14, gap: 0.1, step: 0.3, margin: 0.5, wires: 3 };
const EASE_PER_S = 4;
/** Labels come back once the zoom is this close to the level it is heading for. */
const LABEL_NEAR = 0.04;

const SLATE = new Color("#64748b");
const SILICON = new Color("#5d6d96");
const SUBSTRATE = new Color("#1d6b45");
const GOLD = new Color("#e3b341");
const EPOXY = new Color("#26262d");

const STRIP_LENGTH = CELLS.count * CELLS.pitch;
const cellX = (i: number) => -STRIP_LENGTH / 2 + (i + 0.5) * CELLS.pitch;
const blockTop = (BLOCK.layers - 1) * BLOCK.pitch;

const smooth = (u: number) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};

type Kit = {
  /** A material of this level. Every one fades with the level. */
  paint(color: Color, more?: Partial<MeshStandardMaterial>): MeshStandardMaterial;
  line(color: Color): LineBasicMaterial;
  materials: Material[];
  palette: Palette;
};

function kitFor(palette: Palette): Kit {
  const materials: Material[] = [];
  return {
    palette,
    materials,
    paint(color, more = {}) {
      const m = Object.assign(new MeshStandardMaterial({ color, roughness: 0.6, transparent: true }), more);
      materials.push(m);
      return m;
    },
    line(color) {
      const m = new LineBasicMaterial({ color, transparent: true, opacity: 0.5 });
      materials.push(m);
      return m;
    },
  };
}

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** One word line with a row of channel holes through it. The cells are the rings where the word line meets each hole. */
function wordLine(kit: Kit, marked: number): { group: Group; mark: Object3D } {
  const { palette } = kit;
  const group = new Group();
  group.add(mesh(new BoxGeometry(STRIP_LENGTH, STRIP.thick, STRIP.depth), kit.paint(SLATE, { metalness: 0.3 })));
  const hole = new CylinderGeometry(CELLS.r, CELLS.r, STRIP.thick + 2 * BLOCK.poke, 20);
  const holeMaterial = kit.paint(palette.off.clone().lerp(palette.muted, 0.3));
  /** A cell wraps its hole inside the word line. It is drawn a little taller than the word line so it shows. */
  const ring = new CylinderGeometry(CELLS.r + 0.09, CELLS.r + 0.09, STRIP.thick + 0.08, 24);
  const cellMaterial = kit.paint(palette.accent2, { emissive: palette.accent2.clone(), emissiveIntensity: 0.2 });
  const markMaterial = kit.paint(palette.accent, { emissive: palette.accent.clone(), emissiveIntensity: 0.5 });
  const cells = Array.from({ length: CELLS.count }, (_, i) => {
    group.add(mesh(hole, holeMaterial, cellX(i)));
    const cell = mesh(ring, i === marked ? markMaterial : cellMaterial, cellX(i));
    group.add(cell);
    return cell;
  });
  const mark = cells[marked]!;
  mark.scale.set(1.2, 1.15, 1.2);
  return { group, mark };
}

/** Blocks as instances, one at each z, each `BLOCK.layers` word lines tall with a row of holes through them. */
function blockRow(kit: Kit, zs: readonly number[], color: Color): Group {
  const group = new Group();
  const plates = new InstancedMesh(new BoxGeometry(STRIP_LENGTH, STRIP.thick, STRIP.depth), kit.paint(color, { metalness: 0.3 }), zs.length * BLOCK.layers);
  const holes = new InstancedMesh(
    new CylinderGeometry(CELLS.r, CELLS.r, blockTop + 2 * BLOCK.poke, 12).translate(0, blockTop / 2, 0),
    kit.paint(kit.palette.off.clone().lerp(kit.palette.muted, 0.3)),
    zs.length * CELLS.count,
  );
  const m = new Matrix4();
  zs.forEach((z, b) => {
    for (let l = 0; l < BLOCK.layers; l++) plates.setMatrixAt(b * BLOCK.layers + l, m.makeTranslation(0, l * BLOCK.pitch, z));
    for (let i = 0; i < CELLS.count; i++) holes.setMatrixAt(b * CELLS.count + i, m.makeTranslation(cellX(i), 0, z));
  });
  group.add(plates, holes);
  return group;
}

const BLOCK_ZS = Array.from({ length: PLANE.blocks }, (_, b) => (b - (PLANE.blocks - 1) / 2) * PLANE.gap);

/** Scales `content` to fit the shared box, centered on the origin, inside a group the zoom can move. */
function fitted(content: Object3D): Group {
  const box = new Box3().setFromObject(content);
  const size = box.getSize(new Vector3());
  const k = Math.min(FIT.w / size.x, FIT.h / size.y, FIT.d / size.z);
  const inner = new Group();
  inner.add(content);
  inner.scale.setScalar(k);
  inner.position.copy(box.getCenter(new Vector3()).multiplyScalar(-k));
  const level = new Group();
  level.add(inner);
  return level;
}

/** A label point, placed in the frame of the part it names. */
type Tag = readonly [on: Object3D, x: number, y: number, z: number, side: Anchor["side"]];
type Level = { group: Group; mark: Object3D; materials: Material[]; tags: Record<"Self" | "Child", Tag> };

function pageLevel(kit: Kit): Level {
  const { group, mark } = wordLine(kit, 3);
  return { group, mark, materials: kit.materials, tags: { Self: [group, 0, -(STRIP.thick / 2 + BLOCK.poke), STRIP.depth / 2, "below"], Child: [mark, 0, 0.1, 0, "above"] } };
}

function blockLevel(kit: Kit): Level {
  const group = new Group();
  const markedLayer = 2;
  const plate = new BoxGeometry(STRIP_LENGTH, STRIP.thick, STRIP.depth);
  const plain = kit.paint(SLATE, { metalness: 0.3 });
  const plates = Array.from({ length: BLOCK.layers }, (_, l) => mesh(plate, plain, 0, l * BLOCK.pitch));
  /** The marked word line gets its own material, so the zoom can push it back in depth on its own. */
  const mark = plates[markedLayer]!;
  mark.material = kit.paint(kit.palette.accent, { emissive: kit.palette.accent.clone(), emissiveIntensity: 0.3 });
  group.add(...plates);
  const hole = new CylinderGeometry(CELLS.r, CELLS.r, blockTop + 2 * BLOCK.poke, 20).translate(0, blockTop / 2, 0);
  const holeMaterial = kit.paint(kit.palette.off.clone().lerp(kit.palette.muted, 0.3));
  for (let i = 0; i < CELLS.count; i++) group.add(mesh(hole, holeMaterial, cellX(i)));
  return {
    group,
    mark,
    materials: kit.materials,
    tags: { Self: [group, 0, blockTop + BLOCK.poke, 0, "above"], Child: [mark, STRIP_LENGTH / 2, 0, 0, "right"] },
  };
}

function planeLevel(kit: Kit): Level {
  const group = blockRow(
    kit,
    BLOCK_ZS.filter((_, b) => b !== PLANE.marked),
    SLATE,
  );
  const mark = blockRow(kit, [0], kit.palette.accent);
  mark.position.z = BLOCK_ZS[PLANE.marked]!;
  group.add(mark);
  return {
    group,
    mark,
    materials: kit.materials,
    tags: { Self: [group, 0, blockTop + BLOCK.poke, BLOCK_ZS[0]!, "above"], Child: [mark, 0, -BLOCK.poke, STRIP.depth / 2, "below"] },
  };
}

function dieLevel(kit: Kit): Level {
  const group = new Group();
  const planeDepth = (PLANE.blocks - 1) * PLANE.gap + STRIP.depth;
  const width = DIE.planes * STRIP_LENGTH + (DIE.planes - 1) * DIE.gap;
  const die = mesh(new BoxGeometry(width + 2 * DIE.margin, DIE.thick, planeDepth + 2 * DIE.margin), kit.paint(SILICON, { roughness: 0.35, metalness: 0.2 }), 0, -DIE.thick / 2);
  group.add(die);
  const planes = new Group();
  planes.name = "planes";
  for (let p = 0; p < DIE.planes; p++) {
    const plane = blockRow(kit, BLOCK_ZS, p === DIE.marked ? kit.palette.accent : SLATE);
    plane.scale.y = DIE.flatten;
    plane.position.set((p - (DIE.planes - 1) / 2) * (STRIP_LENGTH + DIE.gap), BLOCK.poke * DIE.flatten, 0);
    planes.add(plane);
  }
  const mark = planes.children[DIE.marked]!;
  group.add(planes);
  return {
    group,
    mark,
    materials: kit.materials,
    tags: {
      Self: [die, -width / 2, -DIE.thick / 2, planeDepth / 2 + DIE.margin, "below"],
      Child: [mark, 0, blockTop + BLOCK.poke, BLOCK_ZS[0]!, "above"],
    },
  };
}

function packageLevel(kit: Kit): Level {
  const group = new Group();
  const die = { w: 6, d: 2.6 };
  const stackW = die.w + (PACKAGE.dies - 1) * PACKAGE.step;
  const base = { w: stackW + 2 * PACKAGE.margin, d: die.d + 2 * PACKAGE.margin, thick: 0.22 };
  group.add(mesh(new BoxGeometry(base.w, base.thick, base.d), kit.paint(SUBSTRATE, { roughness: 0.5 }), 0, -base.thick / 2));
  const ball = new SphereGeometry(0.13, 16, 10);
  const gold = kit.paint(GOLD, { roughness: 0.35, metalness: 0.8 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) group.add(mesh(ball, gold, -base.w / 2 + 0.6 + (i * (base.w - 1.2)) / 7, -base.thick - 0.08, (j - 1) * 0.9));

  const dies = new Group();
  dies.name = "dies";
  const dieGeometry = new BoxGeometry(die.w, PACKAGE.thick, die.d);
  const plain = kit.paint(SILICON, { roughness: 0.35, metalness: 0.2 });
  const marked = kit.paint(kit.palette.accent, { emissive: kit.palette.accent.clone(), emissiveIntensity: 0.3 });
  const left = -stackW / 2;
  const wire = kit.paint(GOLD, { roughness: 0.35, metalness: 0.8 });
  for (let i = 0; i < PACKAGE.dies; i++) {
    const y = (i + 0.5) * (PACKAGE.thick + PACKAGE.gap);
    dies.add(mesh(dieGeometry, i === PACKAGE.dies - 1 ? marked : plain, left + i * PACKAGE.step + die.w / 2, y));
    /** Each die's exposed edge on the staircase is wired down to a pad on the substrate. */
    for (let k = 0; k < PACKAGE.wires; k++) {
      const z = (k - (PACKAGE.wires - 1) / 2) * 0.8;
      const from = new Vector3(left + i * PACKAGE.step + 0.08, y + PACKAGE.thick / 2, z);
      const to = new Vector3(-base.w / 2 + 0.2, 0, z);
      const bend = new Vector3((from.x + to.x) / 2, from.y + 0.25, z);
      group.add(new Mesh(new TubeGeometry(new QuadraticBezierCurve3(from, bend, to), 12, 0.018, 6), wire));
    }
  }
  group.add(dies);
  const mark = dies.children.at(-1)!;
  const height = PACKAGE.dies * (PACKAGE.thick + PACKAGE.gap) + 0.3;
  const moldGeometry = new BoxGeometry(base.w, height, base.d).translate(0, height / 2, 0);
  const mold = mesh(moldGeometry, kit.paint(EPOXY, { opacity: 0.18, depthWrite: false }));
  mold.add(new LineSegments(new EdgesGeometry(moldGeometry), kit.line(kit.palette.muted)));
  mold.name = "mold";
  group.add(mold);
  return {
    group,
    mark,
    materials: kit.materials,
    tags: { Self: [group, 0, -(base.thick + 0.2), base.d / 2, "below"], Child: [mark, 0, PACKAGE.thick / 2, 0, "above"] },
  };
}

const BUILDERS: Record<LevelId, (kit: Kit) => Level> = {
  page: pageLevel,
  block: blockLevel,
  plane: planeLevel,
  die: dieLevel,
  package: packageLevel,
};

/** Where level `i` sits inside level `i + 1`: the center of the mark, and the mark's width over level `i`'s width. */
type Seat = { at: Vector3; scale: number };

export function buildLadder(palette: Palette): LadderModel {
  const root = new Group();
  const anchors = {} as Record<LadderLabel, Anchor>;
  const levels = LEVELS.map((id) => {
    const level = BUILDERS[id](kitFor(palette));
    const outer = fitted(level.group);
    outer.name = id;
    level.mark.name = `${id}Mark`;
    /** Mid-zoom the child sits right on its mark. Pushing the mark back in depth keeps the two from flickering through each other. */
    level.mark.traverse((o) => {
      const m = (o as Partial<Mesh>).material;
      if (m) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
    });
    /** Each label hangs from its own holder, so a level's labels can hide while it zooms. */
    const holders = (["Self", "Child"] as const).map((kind) => {
      const [on, x, y, z, side] = level.tags[kind];
      const holder = new Group();
      on.add(holder);
      anchors[`${id}${kind}`] = anchor(holder, x, y, z, side);
      return holder;
    });
    root.add(outer);
    return { id, outer, holders, ...level };
  });

  root.updateWorldMatrix(true, true);
  const widths = levels.map((l) => new Box3().setFromObject(l.outer).getSize(new Vector3()).x);
  const seats: Seat[] = levels.slice(1).map((l, i) => {
    const box = new Box3().setFromObject(l.mark);
    return { at: box.getCenter(new Vector3()), scale: box.getSize(new Vector3()).x / widths[i]! };
  });

  let z = -1;
  const built = new Map<Material, { opacity: number; depthWrite: boolean }>();
  for (const l of levels) for (const m of l.materials) built.set(m, { opacity: m.opacity, depthWrite: m.depthWrite });
  /** A level that is fading writes no depth, so its faint parts never cut holes in the level it fades over. */
  const show = (i: number, alpha: number) => {
    const l = levels[i]!;
    l.outer.visible = alpha > 0.001;
    for (const m of l.materials) {
      const b = built.get(m)!;
      m.opacity = b.opacity * alpha;
      m.depthWrite = b.depthWrite && alpha > 0.999;
    }
  };

  return {
    root,
    anchors,
    update({ rung }, { dt, still }) {
      const target = Math.min(Math.max(rung, FIRST_RUNG), FIRST_RUNG + LEVELS.length - 1) - FIRST_RUNG;
      z = z < 0 ? target : approach(z, target, dt, still, EASE_PER_S);
      const lo = Math.min(Math.floor(z), LEVELS.length - 2);
      const f = z - lo;
      const { at, scale } = seats[lo]!;
      /** The parent stands 1/scale times bigger when f is 0, with its mark over the child, and shrinks to rest as f reaches 1. */
      const grow = scale ** (f - 1);
      levels.forEach((l, i) => {
        if (i === lo + 1) {
          l.outer.scale.setScalar(grow);
          l.outer.position.copy(at).multiplyScalar(f - grow);
        } else if (i === lo) {
          l.outer.scale.setScalar(grow * scale);
          l.outer.position.copy(at).multiplyScalar(f);
        } else {
          l.outer.scale.setScalar(1);
          l.outer.position.set(0, 0, 0);
        }
        show(i, i === lo ? 1 - smooth((f - 0.5) / 0.5) : i === lo + 1 ? smooth(f / 0.6) : 0);
        for (const h of l.holders) h.visible = Math.abs(z - target) < LABEL_NEAR && i === target;
      });
      return z !== target;
    },
  };
}
