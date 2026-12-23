import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { anchor, type Anchor, type Clock, type Palette, type SceneModel } from "../../../components/sceneModel";

export const FAB_STEP_IDS = ["sand", "purify", "ingot", "wafer", "print", "dice", "package"] as const;
export type FabStepId = (typeof FAB_STEP_IDS)[number];

export type PrintLayerKind = "transistors" | "insulation" | "copper";

/** Each print layer fills the wafer where its mask lets light through. `slits` are the left edges of the openings, in the old 640 px drawing. */
export const PRINT_LAYERS: readonly { readonly kind: PrintLayerKind; readonly slits: readonly number[] }[] = [
  { kind: "transistors", slits: [196, 256, 336, 416] },
  { kind: "insulation", slits: [176, 226, 296, 366, 436] },
  { kind: "copper", slits: [206, 286, 386] },
];

/** `phase` is the print layer being printed, or `PRINT_LAYERS.length` once every layer is done. Only the print step reads it. */
export type FabState = { readonly step: FabStepId; readonly phase: number };

type SandLabel = "sandHeap" | "sandSi" | "sandO1" | "sandO2" | "sandFormula";
type PurifyLabel = "purifyMelt" | "purifyPure";
type IngotLabel = "ingotPull" | "ingotSeed" | "ingotCrystal" | "ingotMelt";
type WaferLabel = "waferIngot" | "waferSaw" | "waferPolished";
type PrintLabel = "printUv" | "printMask" | "printWafer" | "printStatus";
type DiceLabel = "diceWafer" | "diceDie";
type PackageLabel = "packageDie" | "packageLid" | "packagePins" | "packageTested";
export type FabLabel = SandLabel | PurifyLabel | IngotLabel | WaferLabel | PrintLabel | DiceLabel | PackageLabel;
export type FabModel = SceneModel<FabState, FabLabel>;

/**
 * The die grid on the small wafer in the dice step, in the old drawing's px: 30 px pitch, 26 px dies, and a wafer
 * 116 px in radius. A die counts when all four corners sit at least 4 px inside the edge.
 */
const GRID = { pitch: 30, die: 26, radius: 116, margin: 4 } as const;
export const DIES: readonly { readonly i: number; readonly j: number }[] = Array.from({ length: 64 }, (_, k) => ({ i: (k % 8) - 4, j: Math.floor(k / 8) - 4 })).filter(({ i, j }) => {
  const x = i * GRID.pitch + (GRID.pitch - GRID.die) / 2;
  const y = j * GRID.pitch + (GRID.pitch - GRID.die) / 2;
  return [
    [x, y],
    [x + GRID.die, y],
    [x, y + GRID.die],
    [x + GRID.die, y + GRID.die],
  ].every(([cx, cy]) => Math.hypot(cx!, cy!) < GRID.radius - GRID.margin);
});
const PICKED = { i: 0, j: -1 } as const;

/** The old drawing's px in scene units. Every step is about 10 units wide and 5 tall, so one camera frames them all. */
const PX = 0.02;

const SAND = new Color("#d9b76e");
const GRAIN = new Color("#f2dca4");
const SILICON = new Color("#8b9dc3");
const SILICON_LIGHT = new Color("#c7d2fe");
const INGOT = new Color("#9aa6c4");
const WAFER = new Color("#7184b8");
const DIE = new Color("#4b5d8a");
const MELT = new Color("#fb923c");
const OXYGEN = new Color("#f87171");
const COPPER = new Color("#d08b4f");
const QUARTZ = new Color("#94a3b8");
const MASK = new Color("#64748b");
const RESIST = new Color("#fef3c7");
const BOARD = new Color("#14532d");
const BOARD_EDGE = new Color("#22c55e");
const PIN = new Color("#eab308");
const LID_METAL = new Color("#cbd5e1");
const LID_EDGE = new Color("#94a3b8");
const IMPURITY = ["#64748b", "#a3e635", "#f472b6"].map((c) => new Color(c));

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const backOut = (p: number) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2;
/** How far along an animation that starts at `delay` and lasts `duration` is, `s` seconds into the step. */
const along = (s: number, delay: number, duration: number) => clamp01((s - delay) / duration);

function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type Step<L extends FabLabel> = {
  readonly group: Group;
  readonly anchors: Record<L, Anchor>;
  /**
   * Poses the step `s` seconds after it appeared. Under reduced motion `s` is Infinity and every part sits in its
   * end state. Returns true while anything still moves.
   */
  pose(s: number, state: FabState, clock: Clock): boolean;
};

const standard = (color: Color, roughness = 0.7, more: Partial<MeshStandardMaterial> = {}) =>
  Object.assign(new MeshStandardMaterial({ color: color.clone(), roughness }), more);

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** A solid with its sharp edges drawn, so its shape reads on a background of about the same brightness. */
function outlined(m: Mesh, edge: Color, opacity = 0.6): Mesh {
  m.add(new LineSegments(new EdgesGeometry(m.geometry, 30), new LineBasicMaterial({ color: edge, transparent: true, opacity })));
  return m;
}

/** A cylinder from y = 0 up to y = 1, to stretch with `scale.y`. */
const riser = (radius: number, segments = 32) => new CylinderGeometry(radius, radius, 1, segments).translate(0, 0.5, 0);

/** Grows `o` from nothing, hiding it while it has no size. */
function grow(o: Object3D, scale: number) {
  o.visible = scale > 1e-3;
  o.scale.setScalar(Math.max(scale, 1e-3));
}

/** A crucible with molten silicon in it, standing on a heater. Its bottom is at y = 0. */
function crucible(palette: Palette, radius: number, height: number, level: number) {
  const group = new Group();
  const wall = 0.07;
  const round = 0.25;
  const profile = [
    new Vector2(0, 0),
    new Vector2(radius - round, 0),
    new Vector2(radius - round * 0.3, round * 0.3),
    new Vector2(radius, round),
    new Vector2(radius, height),
    new Vector2(radius - wall, height),
    new Vector2(radius - wall, round),
    new Vector2(radius - round, wall),
    new Vector2(0, wall),
  ];
  const cup = mesh(new LatheGeometry(profile, 48), standard(QUARTZ, 0.45, { side: DoubleSide }));
  cup.name = "crucible";
  const meltMaterial = standard(MELT, 0.4, { emissive: MELT.clone(), emissiveIntensity: 0.85 });
  const melt = mesh(new CylinderGeometry(radius - wall - 0.01, radius - round, level - wall, 48), meltMaterial, 0, wall + (level - wall) / 2, 0);
  melt.name = "melt";
  const heaterMaterial = standard(palette.bad, 0.6, { emissive: MELT.clone(), emissiveIntensity: 0.5 });
  const heater = mesh(new CylinderGeometry(radius * 0.9, radius * 0.9, 0.12, 48), heaterMaterial, 0, -0.14, 0);
  heater.name = "heater";
  group.add(cup, melt, heater);
  return {
    group,
    /** The heater glows brighter and dimmer, about once a second. */
    pulse(t: number, still: boolean) {
      heaterMaterial.emissiveIntensity = still ? 0.7 : 0.5 + 0.4 * Math.sin((2 * Math.PI * t) / 1.1) ** 2;
    },
  };
}

/** A cylindrical ingot with the four faint ridges a real one shows along its length, lying along y from 0 to 1. */
function ingotBody(radius: number) {
  const material = standard(INGOT, 0.3, { metalness: 0.55 });
  const body = mesh(riser(radius, 48), material);
  const ridgeMaterial = standard(SILICON_LIGHT, 0.4, { metalness: 0.4 });
  const ridge = new BoxGeometry(0.05, 1, 0.05).translate(0, 0.5, 0);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    body.add(mesh(ridge, ridgeMaterial, radius * Math.cos(a), 0, radius * Math.sin(a)));
  }
  return body;
}

/** One die, 1 unit square, with four cores and a strip of wiring on top, as in the old drawing. */
const DIE_PARTS: readonly { readonly x: number; readonly z: number; readonly w: number; readonly d: number; readonly kind: "core" | "strip" }[] = [
  ...[
    [-10, -10],
    [1, -10],
    [-10, 1],
    [1, 1],
  ].map(([x, z]) => ({ x: (x! + 4.5) / 26, z: (z! + 3) / 26, w: 9 / 26, d: 6 / 26, kind: "core" as const })),
  { x: 0, z: 9.25 / 26, w: 20 / 26, d: 2.5 / 26, kind: "strip" },
];
const DIE_THICK = 0.06;

function dieMaterials(palette: Palette) {
  return {
    body: standard(DIE, 0.5, { metalness: 0.2 }),
    core: standard(palette.accent2, 0.5),
    strip: standard(palette.accent, 0.5),
  };
}

function dieModel(materials: ReturnType<typeof dieMaterials>): Group {
  const die = new Group();
  die.add(outlined(mesh(new BoxGeometry(1, DIE_THICK, 1), materials.body), SILICON_LIGHT, 0.5));
  for (const p of DIE_PARTS) die.add(mesh(new BoxGeometry(p.w, 0.012, p.d), materials[p.kind], p.x, DIE_THICK / 2 + 0.006, p.z));
  return die;
}

function buildSand(palette: Palette): Step<SandLabel> {
  const group = new Group();
  const HEAP = { x: -2.1, base: -2.2, r: 2.6, h: 1.7 };
  const heapAt = (r: number) => HEAP.h * (1 - (r / HEAP.r) ** 2) ** 1.6;
  const profile = Array.from({ length: 25 }, (_, k) => new Vector2((HEAP.r * (24 - k)) / 24, heapAt((HEAP.r * (24 - k)) / 24)));
  const heap = mesh(new LatheGeometry(profile, 48), standard(SAND, 1, { side: DoubleSide }), HEAP.x, HEAP.base, 0);
  heap.name = "heap";

  const rand = random(11);
  const grainShape = new IcosahedronGeometry(1, 0);
  const grainMaterial = standard(GRAIN, 0.8, { flatShading: true });
  const grains = Array.from({ length: 70 }, () => {
    const r = Math.sqrt(rand()) * HEAP.r * 0.92;
    const a = (rand() - 0.5) * 1.15 * Math.PI;
    const size = 0.05 + rand() * 0.06;
    const rest = new Vector3(HEAP.x + r * Math.sin(a), HEAP.base + heapAt(r) + size * 0.4, r * Math.cos(a));
    const m = mesh(grainShape, grainMaterial, rest.x, rest.y, rest.z);
    m.scale.setScalar(size);
    m.rotation.set(rand() * 3, rand() * 3, 0);
    group.add(m);
    return { mesh: m, rest };
  });
  /** The magnifier: one grain circled, and the formula unit of quartz blown up beside it. */
  const lens = new Group();
  lens.name = "molecule";
  const LENS = { x: 2.5, y: 0.3, r: 1.75 };
  lens.position.set(LENS.x, LENS.y, 0);
  const lineMaterial = standard(palette.muted, 0.6);
  lens.add(mesh(new TorusGeometry(LENS.r, 0.035, 8, 64), lineMaterial));
  const silicon = mesh(new SphereGeometry(0.5, 32, 20), standard(SILICON, 0.45));
  silicon.name = "silicon-atom";
  const oxygen = new SphereGeometry(0.33, 32, 20);
  const oxygenMaterial = standard(OXYGEN, 0.45);
  const o1 = mesh(oxygen, oxygenMaterial, -1.05, 0, 0);
  const o2 = mesh(oxygen, oxygenMaterial, 1.05, 0, 0);
  o1.name = o2.name = "oxygen-atom";
  const bond = new CylinderGeometry(0.07, 0.07, 1.05, 12).rotateZ(Math.PI / 2);
  lens.add(silicon, o1, o2, mesh(bond, lineMaterial, -0.52, 0, 0), mesh(bond, lineMaterial, 0.52, 0, 0));

  const circled = grains[3]!.rest;
  const ring = mesh(new TorusGeometry(0.17, 0.025, 8, 24), lineMaterial, circled.x, circled.y, circled.z);
  const lensEdge = new Vector3(LENS.x - LENS.r * 0.94, LENS.y - LENS.r * 0.34, 0);
  const lead = mesh(new CylinderGeometry(0.012, 0.012, 1, 6), lineMaterial);
  lead.position.lerpVectors(circled, lensEdge, 0.5);
  lead.scale.y = circled.distanceTo(lensEdge);
  lead.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), lensEdge.clone().sub(circled).normalize());
  const pointer = new Group();
  pointer.add(ring, lead);
  group.add(heap, lens, pointer);

  const anchors: Record<SandLabel, Anchor> = {
    sandHeap: anchor(heap, 0, HEAP.h + 0.1, 0, "above"),
    sandSi: anchor(silicon, 0, 0, 0.5),
    sandO1: anchor(o1, 0, 0, 0.33),
    sandO2: anchor(o2, 0, 0, 0.33),
    sandFormula: anchor(lens, 0, -LENS.r - 0.05, 0, "below"),
  };

  return {
    group,
    anchors,
    pose(s) {
      grains.forEach(({ mesh: m, rest }, i) => {
        m.position.y = rest.y + 3 * (1 - easeOut(along(s, i * 0.02, 0.6)));
      });
      const pop = along(s, 1, 0.5);
      grow(lens, pop === 0 ? 0 : 0.3 + 0.7 * backOut(pop));
      grow(pointer, pop === 0 ? 0 : 1);
      return s < 1.5 + grains.length * 0.02;
    },
  };
}

function buildPurify(palette: Palette): Step<PurifyLabel> {
  const group = new Group();
  const C = { x: -1.5, base: -2.1, r: 2.0, h: 1.8, level: 1.25 };
  const pot = crucible(palette, C.r, C.h, C.level);
  pot.group.position.set(C.x, C.base, 0);
  group.add(pot.group);

  const surface = C.base + C.level;
  const atom = new SphereGeometry(0.13, 20, 14);
  const impurities = Array.from({ length: 12 }, (_, i) => {
    const material = standard(IMPURITY[i % 3]!, 0.5, { transparent: true });
    const start = new Vector3(C.x + (((i * 47) % 150) / 150 - 0.5) * 2.8, surface, (((i * 17) % 30) / 30 - 0.5) * 2);
    const m = mesh(atom, material, start.x, start.y, start.z);
    m.name = "impurity";
    group.add(m);
    return { mesh: m, material, start, drift: (i % 2 ? 1 : -1) * 0.5, delay: i * 0.22 };
  });
  const RISE = 3.3;
  const CYCLE = 2.6;

  const anchors: Record<PurifyLabel, Anchor> = {
    purifyMelt: anchor(pot.group, -C.r, C.level, 0, "left"),
    purifyPure: anchor(group, C.x + C.r + 0.5, surface + 0.9, 0, "right"),
  };

  return {
    group,
    anchors,
    pose(s, _state, { t, still }) {
      pot.pulse(t, still);
      for (const [k, im] of impurities.entries()) {
        /** Under reduced motion each atom holds at its own height on the way out, so all twelve show. */
        const u = still ? 0.12 + (0.7 * k) / (impurities.length - 1) : s < im.delay ? -1 : ((s - im.delay) % CYCLE) / CYCLE;
        im.mesh.visible = u >= 0;
        if (u < 0) continue;
        const up = easeOut(u);
        im.mesh.position.set(im.start.x + im.drift * up, im.start.y + RISE * up, im.start.z);
        im.material.opacity = still ? 1 : u < 0.5 ? u * 2 : 2 - u * 2;
      }
      const shown = still || s >= 0.4;
      anchors.purifyPure.at.visible = shown;
      return !still;
    },
  };
}

function buildIngot(palette: Palette): Step<IngotLabel> {
  const group = new Group();
  const C = { x: -0.6, base: -2.6, r: 2.4, h: 1.3, level: 1.0 };
  const pot = crucible(palette, C.r, C.h, C.level);
  pot.group.position.set(C.x, C.base, 0);
  group.add(pot.group);

  /** 30 cm across, so the crucible, about 80 cm across in a real puller, is 2.7 times as wide. */
  const R = 0.9;
  const BODY = 2.6;
  const SHOULDER = 0.45;
  const NECK = { r: 0.09, h: 0.3 };
  const SEED = { w: 0.32, h: 0.3 };
  const TOP = 2.7;
  const surface = C.base + C.level;

  const crystal = new Group();
  crystal.position.set(C.x, surface, 0);
  const spin = new Group();
  const body = ingotBody(R);
  body.name = "crystal";
  const shoulder = mesh(new CylinderGeometry(NECK.r, R, SHOULDER, 48).translate(0, SHOULDER / 2, 0), body.material as Material);
  const neck = mesh(riser(NECK.r), body.material as Material);
  neck.scale.y = NECK.h;
  const seed = outlined(mesh(new BoxGeometry(SEED.w, SEED.h, SEED.w).translate(0, SEED.h / 2, 0), standard(SILICON_LIGHT, 0.4)), SILICON, 0.9);
  seed.name = "seed";
  spin.add(body, shoulder, neck, seed);
  const rodMaterial = standard(QUARTZ, 0.4, { metalness: 0.5 });
  const rod = mesh(riser(0.035, 12), rodMaterial);
  rod.name = "rod";

  /** A curved arrow around the rod shows which way the crystal turns. */
  const arrow = new Group();
  const arrowMaterial = standard(palette.accent, 0.5);
  arrow.add(mesh(new TorusGeometry(0.45, 0.03, 8, 40, 1.5 * Math.PI).rotateX(Math.PI / 2), arrowMaterial));
  const head = mesh(new CylinderGeometry(0, 0.08, 0.2, 12), arrowMaterial, 0.45, 0, 0);
  head.rotation.x = -Math.PI / 2;
  arrow.add(head);
  arrow.position.set(C.x, TOP - 0.3, 0);
  crystal.add(spin, rod);
  group.add(crystal, arrow);

  const anchors: Record<IngotLabel, Anchor> = {
    ingotPull: anchor(group, C.x + 0.55, TOP - 0.3, 0, "right"),
    ingotSeed: anchor(seed, -SEED.w / 2, SEED.h / 2, 0, "left"),
    ingotCrystal: anchor(body, R, 0.5, 0, "right"),
    ingotMelt: anchor(pot.group, C.r, C.level, 0, "right"),
  };

  const GROW = 5;
  const HOLD = 1.4;
  return {
    group,
    anchors,
    pose(s, _state, { t, still }) {
      pot.pulse(t, still);
      const p = still ? 1 : easeInOut(Math.min(1, (s % (GROW + HOLD)) / GROW));
      const length = Math.max(1e-3, BODY * p);
      body.scale.y = length;
      shoulder.position.y = length;
      neck.position.y = length + SHOULDER;
      seed.position.y = length + SHOULDER + NECK.h;
      const seedTop = length + SHOULDER + NECK.h + SEED.h;
      rod.position.y = seedTop;
      rod.scale.y = TOP - surface - seedTop;
      spin.rotation.y = still ? 0.4 : t * 0.9;
      arrow.rotation.y = spin.rotation.y;
      return !still;
    },
  };
}

function buildWafer(palette: Palette): Step<WaferLabel> {
  const group = new Group();
  const R = 0.9;
  /** A 300 mm wafer is about 0.78 mm thick. */
  const THICK = (2 * R * 0.78) / 300;
  const END = -1.0;
  const ingot = ingotBody(R);
  ingot.name = "sliced-ingot";
  ingot.rotation.z = -Math.PI / 2;
  ingot.position.x = -4.7;
  ingot.scale.y = END + 4.7;
  const face = mesh(new CylinderGeometry(R, R, 0.002, 48).rotateZ(Math.PI / 2), standard(SILICON_LIGHT, 0.35, { metalness: 0.4 }), END, 0, 0);
  group.add(ingot, face);

  const saw = new Group();
  saw.name = "saw";
  saw.position.x = END + 0.12;
  const bladeMaterial = standard(palette.warn, 0.35, { metalness: 0.6, emissive: palette.warn.clone(), emissiveIntensity: 0.15 });
  const blade = new Group();
  blade.add(mesh(new CylinderGeometry(1.3, 1.3, 0.02, 64).rotateZ(Math.PI / 2), bladeMaterial));
  const tooth = new BoxGeometry(0.04, 0.09, 0.09);
  const teethMaterial = standard(palette.text, 0.3, { metalness: 0.7 });
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * 2 * Math.PI;
    const m = mesh(tooth, teethMaterial, 0, 1.3 * Math.cos(a), 1.3 * Math.sin(a));
    m.rotation.x = -a;
    blade.add(m);
  }
  blade.add(mesh(new CylinderGeometry(0.28, 0.28, 0.08, 24).rotateZ(Math.PI / 2), standard(palette.muted, 0.4, { metalness: 0.6 })));
  saw.add(blade);
  group.add(saw);

  const sliceShape = new CylinderGeometry(R, R, THICK, 48).rotateZ(Math.PI / 2);
  const sliceMaterial = standard(SILICON, 0.55, { metalness: 0.3 });
  const slices = Array.from({ length: 5 }, (_, i) => {
    const m = outlined(mesh(sliceShape, sliceMaterial), SILICON_LIGHT, 0.7);
    m.name = "slice";
    group.add(m);
    return { mesh: m, to: END + 0.55 + i * 0.42, delay: 0.4 + i * 0.4 };
  });

  /** Polished like a mirror, and tipped toward the light so it shines. */
  const polished = new Group();
  polished.name = "polished";
  polished.position.set(3.0, 0, 0);
  polished.rotation.set(-0.5, 0.45, 0);
  const mirror = outlined(mesh(new CylinderGeometry(R, R, THICK, 64).rotateX(Math.PI / 2), standard(SILICON_LIGHT, 0.16, { metalness: 0.9 })), SILICON_LIGHT, 0.9);
  polished.add(mirror);
  group.add(polished);

  const anchors: Record<WaferLabel, Anchor> = {
    waferIngot: anchor(group, -2.9, -R, 0, "below"),
    waferSaw: anchor(saw, 0, 1.4, 0, "above"),
    waferPolished: anchor(polished, 0, -R - 0.05, 0, "below"),
  };

  return {
    group,
    anchors,
    pose(s, _state, { t, still }) {
      blade.rotation.x = still ? 0 : -t * 4;
      for (const sl of slices) {
        const p = easeOut(along(s, sl.delay, 0.6));
        sl.mesh.visible = s >= sl.delay;
        sl.mesh.position.x = END + (sl.to - END) * p;
      }
      const pop = along(s, 2.6, 0.6);
      grow(polished, pop === 0 ? 0 : 0.5 + 0.5 * backOut(pop));
      return !still;
    },
  };
}

function buildPrint(palette: Palette): Step<PrintLabel> {
  const group = new Group();
  const SLIT = 26 * PX;
  const LAYER = 12 * PX;
  const DEPTH = 3;
  const W = 300 * PX;
  const x = (px: number) => (px - 320) * PX;
  const y = (py: number) => (140 - py) * PX;
  const TOP = y(232);
  const MASK_Y = { top: y(96), bottom: y(108) };
  const LAMP = { top: y(8), bottom: y(36) };

  const wafer = outlined(mesh(new BoxGeometry(W, 30 * PX, DEPTH), standard(SILICON, 0.5)), SILICON_LIGHT, 0.5);
  wafer.position.y = TOP - 15 * PX;
  wafer.name = "wafer";
  group.add(wafer);

  const layerColor: Record<PrintLayerKind, Color> = { transistors: palette.electron, insulation: palette.accent2, copper: COPPER };
  const strip = new BoxGeometry(SLIT, LAYER, DEPTH).translate(0, LAYER / 2, 0);
  const layers = PRINT_LAYERS.map((layer, i) => {
    const g = new Group();
    g.name = `layer-${layer.kind}`;
    g.position.y = TOP + i * LAYER;
    const material = standard(layerColor[layer.kind], 0.5, { metalness: layer.kind === "copper" ? 0.5 : 0 });
    for (const px of layer.slits) g.add(mesh(strip, material, x(px + 13), 0, 0));
    group.add(g);
    return g;
  });

  /** One mask per layer: a plate with openings where that layer's slits are. */
  const plate = MASK_Y.top - MASK_Y.bottom;
  const maskMaterial = standard(MASK, 0.6, { metalness: 0.3 });
  const masks = PRINT_LAYERS.map((layer) => {
    const g = new Group();
    g.name = "mask";
    const edges = [x(170), ...layer.slits.map((px) => x(px + 26))];
    const ends = [...layer.slits.map(x), x(470)];
    edges.forEach((from, k) => {
      const to = ends[k]!;
      g.add(outlined(mesh(new BoxGeometry(to - from, plate, DEPTH), maskMaterial, (from + to) / 2, (MASK_Y.top + MASK_Y.bottom) / 2, 0), MASK, 0.8));
    });
    group.add(g);
    return g;
  });

  const lampMaterial = standard(palette.accent2, 0.4, { emissive: palette.accent2.clone(), emissiveIntensity: 0.6 });
  const lamp = mesh(new BoxGeometry(200 * PX, LAMP.top - LAMP.bottom, 2), lampMaterial, 0, (LAMP.top + LAMP.bottom) / 2, 0);
  lamp.name = "lamp";
  group.add(lamp);

  /** The light stands for where UV reaches, so it may fade in and out. */
  const coneMaterial = standard(palette.accent2, 0.6, { transparent: true, depthWrite: false, emissive: palette.accent2.clone(), emissiveIntensity: 0.4 });
  const coneHeight = LAMP.bottom - MASK_Y.top;
  const cone = mesh(new CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * (W / (168 * PX)), coneHeight, 4, 1, true).rotateY(Math.PI / 4), coneMaterial, 0, MASK_Y.top + coneHeight / 2, 0);
  cone.scale.set(168 * PX, 1, 1.7);
  const beamMaterial = coneMaterial.clone();
  const beams = PRINT_LAYERS.map((layer, i) => {
    const g = new Group();
    const surface = TOP + (i + 1) * LAYER;
    const h = MASK_Y.bottom - surface;
    for (const px of layer.slits) g.add(mesh(new BoxGeometry(SLIT, h, DEPTH), beamMaterial, x(px + 13), surface + h / 2, 0));
    group.add(g);
    return g;
  });
  const resist = PRINT_LAYERS.map((_, i) => {
    const m = mesh(new BoxGeometry(W, 4 * PX, DEPTH), standard(RESIST, 0.6, { transparent: true, opacity: 0.5, depthWrite: false }), 0, TOP + (i + 1) * LAYER - 2 * PX, 0);
    group.add(m);
    return m;
  });
  group.add(cone);

  const anchors: Record<PrintLabel, Anchor> = {
    printUv: anchor(lamp, 0, 0, 1),
    printMask: anchor(group, x(170), (MASK_Y.top + MASK_Y.bottom) / 2, 0, "left"),
    printWafer: anchor(wafer, -W / 2, 0, 0, "left"),
    printStatus: anchor(group, W / 2 + 0.3, y(160), 0, "right"),
  };

  let shownPhase = -1;
  let phaseStart = 0;
  return {
    group,
    anchors,
    pose(s, { phase }, { still }) {
      if (phase !== shownPhase || s < phaseStart) {
        shownPhase = phase;
        phaseStart = s;
      }
      const local = still ? Infinity : s - phaseStart;
      const printing = phase < PRINT_LAYERS.length;
      layers.forEach((g, i) => {
        const h = i < phase ? 1 : i === phase ? easeOut(along(local, 0.6, 0.4)) : 0;
        g.visible = h > 0;
        g.scale.y = Math.max(h, 1e-3);
      });
      masks.forEach((m, i) => (m.visible = i === phase));
      beams.forEach((b, i) => (b.visible = i === phase));
      resist.forEach((r, i) => (r.visible = i === phase));
      cone.visible = printing;
      /** A flash that settles to a steady glow: 0, then 0.9 at 0.3 s, then 0.4 at 1 s. */
      const flash = local < 0.3 ? (0.9 * local) / 0.3 : local < 1 ? 0.9 - (0.5 * (local - 0.3)) / 0.7 : 0.4;
      coneMaterial.opacity = 0.3 * flash;
      beamMaterial.opacity = 0.7 * flash;
      return printing && local < 1;
    },
  };
}

function buildDice(palette: Palette): Step<DiceLabel> {
  const group = new Group();
  const tilt = new Group();
  tilt.rotation.x = 0.55;
  tilt.position.x = -1.0;
  group.add(tilt);
  const R = GRID.radius * PX;
  const P = GRID.pitch * PX;
  const D = GRID.die * PX;
  const THICK = 0.03;

  const wafer = outlined(mesh(new CylinderGeometry(R, R, THICK, 96), standard(WAFER, 0.35, { metalness: 0.4 })), SILICON_LIGHT, 0.9);
  wafer.name = "wafer";
  tilt.add(wafer);

  const materials = dieMaterials(palette);
  const dieY = THICK / 2 + (DIE_THICK * D) / 2;
  const centerOf = ({ i, j }: { i: number; j: number }) => new Vector3((i + 0.5) * P, dieY, (j + 0.5) * P);
  const onWafer = DIES.filter((d) => d.i !== PICKED.i || d.j !== PICKED.j);
  const body = new InstancedMesh(new BoxGeometry(1, DIE_THICK, 1), materials.body, onWafer.length);
  body.name = "dies";
  const cores = new InstancedMesh(new BoxGeometry(1, 0.012, 1), materials.core, onWafer.length * 4);
  const strips = new InstancedMesh(new BoxGeometry(1, 0.012, 1), materials.strip, onWafer.length);
  const m = new Matrix4();
  const q = new Quaternion();
  let nc = 0;
  onWafer.forEach((d, n) => {
    const c = centerOf(d);
    body.setMatrixAt(n, m.compose(c, q, new Vector3(D, D, D)));
    for (const p of DIE_PARTS) {
      const at = new Vector3(c.x + p.x * D, c.y + (DIE_THICK / 2 + 0.006) * D, c.z + p.z * D);
      const scale = new Vector3(p.w * D, D, p.d * D);
      if (p.kind === "core") cores.setMatrixAt(nc++, m.compose(at, q, scale));
      else strips.setMatrixAt(n, m.compose(at, q, scale));
    }
  });
  tilt.add(body, cores, strips);

  /** Saw cuts run in the gaps between dies, along x first, then along z. */
  const cutMaterial = standard(palette.warn, 0.5, { emissive: palette.warn.clone(), emissiveIntensity: 0.5 });
  const alongX = new BoxGeometry(1, 0.02, 0.03).translate(0.5, 0, 0);
  const alongZ = new BoxGeometry(0.03, 0.02, 1).translate(0, 0, 0.5);
  const cuts = [-3, -2, -1, 0, 1, 2, 3].flatMap((k, n) => {
    const c = k * P;
    const half = Math.sqrt(R * R - c * c);
    const a = mesh(alongZ, cutMaterial, c, THICK / 2 + 0.01, -half);
    const b = mesh(alongX, cutMaterial, -half, THICK / 2 + 0.01, c);
    tilt.add(a, b);
    return [
      { mesh: a, length: 2 * half, delay: n * 0.08, axis: "z" as const },
      { mesh: b, length: 2 * half, delay: 0.6 + n * 0.08, axis: "x" as const },
    ];
  });
  for (const c of cuts) c.mesh.name = "cut";

  const picked = dieModel(materials);
  picked.name = "picked";
  tilt.add(picked);
  const from = centerOf(PICKED);
  const to = new Vector3(R + 1.9, 0.9, 0.3);
  const BIG = 3;

  const anchors: Record<DiceLabel, Anchor> = {
    diceWafer: anchor(tilt, -R * 0.72, 0, R * 0.72, "left"),
    diceDie: anchor(tilt, to.x, to.y, to.z - (BIG * D) / 2 - 0.1, "above"),
  };

  return {
    group,
    anchors,
    pose(s) {
      for (const c of cuts) {
        const p = along(s, c.delay, 0.5);
        c.mesh.visible = p > 0;
        c.mesh.scale[c.axis] = Math.max(p * c.length, 1e-3);
      }
      const lift = easeInOut(along(s, 1.6, 1));
      picked.position.lerpVectors(from, to, lift);
      picked.scale.setScalar(D * (1 + (BIG - 1) * lift));
      anchors.diceDie.at.visible = s >= 2.6;
      return s < 2.7;
    },
  };
}

function buildPackage(palette: Palette): Step<PackageLabel> {
  const group = new Group();
  const tilt = new Group();
  tilt.rotation.x = 0.5;
  tilt.position.y = 0.2;
  group.add(tilt);
  const SIDE = 200 * PX;
  const THICK = 0.16;

  const substrate = outlined(mesh(new BoxGeometry(SIDE, THICK, SIDE), standard(BOARD, 0.7)), BOARD_EDGE, 0.5);
  substrate.name = "substrate";
  tilt.add(substrate);

  /** Pins under the package, in a grid with the middle left empty, as on a pin grid array. */
  const GRIDN = 14;
  const pitch = (SIDE - 0.3) / (GRIDN - 1);
  const holes = Array.from({ length: GRIDN * GRIDN }, (_, k) => ({ a: k % GRIDN, b: Math.floor(k / GRIDN) })).filter(
    ({ a, b }) => Math.max(Math.abs(a - (GRIDN - 1) / 2), Math.abs(b - (GRIDN - 1) / 2)) > 3,
  );
  const PIN_H = 0.32;
  const pins = new InstancedMesh(new CylinderGeometry(0.035, 0.035, PIN_H, 8), standard(PIN, 0.35, { metalness: 0.8 }), holes.length);
  pins.name = "pins";
  const m = new Matrix4();
  holes.forEach(({ a, b }, n) =>
    pins.setMatrixAt(n, m.makeTranslation(-SIDE / 2 + 0.15 + a * pitch, -THICK / 2 - PIN_H / 2, -SIDE / 2 + 0.15 + b * pitch)),
  );
  tilt.add(pins);

  const DIE_SIZE = GRID.die * PX * 2.6;
  const die = dieModel(dieMaterials(palette));
  die.name = "die";
  die.scale.setScalar(DIE_SIZE);
  const dieRest = THICK / 2 + (DIE_THICK * DIE_SIZE) / 2;
  tilt.add(die);

  const LID = { side: 124 * PX, h: 0.2 };
  const lid = outlined(mesh(new BoxGeometry(LID.side, LID.h, LID.side), standard(LID_METAL, 0.35, { metalness: 0.6 })), LID_EDGE, 0.5);
  lid.name = "lid";
  const lidRest = THICK / 2 + LID.h / 2;
  tilt.add(lid);

  const anchors: Record<PackageLabel, Anchor> = {
    packageDie: anchor(die, -0.5, 0, 0, "left"),
    packageLid: anchor(lid, LID.side / 2, LID.h / 2, -LID.side / 2, "right"),
    packagePins: anchor(tilt, SIDE / 2, -THICK / 2 - PIN_H, SIDE / 2 - 0.4, "right"),
    packageTested: anchor(tilt, 0, -THICK / 2 - PIN_H, SIDE / 2, "below"),
  };

  const DROP = 3;
  return {
    group,
    anchors,
    pose(s) {
      const dieIn = along(s, 0.2, 0.7);
      die.visible = dieIn > 0;
      die.position.y = dieRest + DROP * (1 - easeOut(dieIn));
      const lidIn = along(s, 1.5, 0.8);
      lid.visible = lidIn > 0;
      lid.position.y = lidRest + DROP * (1 - easeOut(lidIn));
      anchors.packageDie.at.visible = s >= 0.6;
      anchors.packageLid.at.visible = s >= 1.3 + 0.4;
      anchors.packagePins.at.visible = s >= 2.0;
      anchors.packageTested.at.visible = s >= 2.6;
      return s < 2.7;
    },
  };
}

/**
 * The seven steps from sand to a packaged chip, one physical object each, centered on one spot so a single camera
 * frames every step. Not to scale between steps.
 */
export function buildFabrication(palette: Palette): FabModel {
  const root = new Group();
  const steps = {
    sand: buildSand(palette),
    purify: buildPurify(palette),
    ingot: buildIngot(palette),
    wafer: buildWafer(palette),
    print: buildPrint(palette),
    dice: buildDice(palette),
    package: buildPackage(palette),
  };
  for (const [id, step] of Object.entries(steps)) {
    step.group.name = id;
    root.add(step.group);
  }
  const anchors: Record<FabLabel, Anchor> = {
    ...steps.sand.anchors,
    ...steps.purify.anchors,
    ...steps.ingot.anchors,
    ...steps.wafer.anchors,
    ...steps.print.anchors,
    ...steps.dice.anchors,
    ...steps.package.anchors,
  };

  /** Built in every step's end state, so the camera fits where things come to rest. */
  const end: Clock = { t: 0, dt: 0, still: true };
  for (const step of Object.values(steps)) step.pose(Infinity, { step: "sand", phase: PRINT_LAYERS.length }, end);

  let shown: FabStepId | null = null;
  let since = 0;
  return {
    root,
    anchors,
    update(state, clock) {
      if (state.step !== shown) {
        shown = state.step;
        since = clock.t;
      }
      for (const id of FAB_STEP_IDS) steps[id].group.visible = id === state.step;
      return steps[state.step].pose(clock.still ? Infinity : clock.t - since, state, clock);
    },
  };
}
