import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Path, Shape, Vector3 } from "three";
import type { HddPart } from "./parts";
import { partMesh, type DriveModel, type Look } from "./model3d";

/** A 3.5-inch drive is 101.6 mm wide, 147 mm long, and 26.1 mm tall (SFF-8301). */
export const CASE = { w: 101.6, l: 147, h: 26.1, wall: 3, floor: 3 } as const;
/** 3.5-inch drives use 95 mm platters. */
export const PLATTER = { r: 47.5, thick: 1.27, levels: [9, 15] } as const;
export const HUB_R = 12.5;
/** The platter's center sits toward the front of the drive. */
export const PLATTER_CENTER = { x: 0, z: -22 } as const;
/** The arm pivots near the back corner. */
export const PIVOT = { x: 28, z: 40 } as const;
export const ARM_LENGTH = 52;
/** The arm rests 25° to the side of the platter's center and swings 12° either way. */
const REST_OFFSET = (25 * Math.PI) / 180;
export const SWING = (12 * Math.PI) / 180;
/** Revolutions per second on screen. A real 7200 RPM platter turns 120 times a second. */
const SHOWN_RPS = 0.4;

export const ALUMINUM: Look = { color: 0xb7bcc6, metalness: 0.75, roughness: 0.45 };
const CAST: Look = { color: 0x6f7682, metalness: 0.55, roughness: 0.6 };
export const MIRROR: Look = { color: 0xe4e8ef, metalness: 1, roughness: 0.1 };
export const STEEL: Look = { color: 0xc9ced8, metalness: 0.9, roughness: 0.28 };
export const COPPER: Look = { color: 0xc97b3f, metalness: 0.7, roughness: 0.35 };
export const NICKEL: Look = { color: 0x8f959f, metalness: 0.85, roughness: 0.35 };
export const CERAMIC: Look = { color: 0x2b303b, roughness: 0.35 };
const PCB: Look = { color: 0x1d6b45, roughness: 0.65 };
const CHIP: Look = { color: 0x1c1f26, roughness: 0.45 };
export const GOLD: Look = { color: 0xe2b34d, metalness: 1, roughness: 0.3 };

const box = (part: HddPart, look: Look, [w, h, d]: readonly [number, number, number], [x, y, z]: readonly [number, number, number]) => {
  const m = partMesh(part, new BoxGeometry(w, h, d), look);
  m.position.set(x, y, z);
  return m;
};

/** A flat shape drawn in the xz plane, `thick` mm tall, with its base at `y`. */
const slab = (part: HddPart, look: Look, shape: Shape, thick: number, y: number) => {
  const geometry = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 24 });
  geometry.rotateX(Math.PI / 2);
  const m = partMesh(part, geometry, look);
  m.position.y = y + thick;
  return m;
};

const polygon = (points: readonly (readonly [number, number])[]) => {
  const s = new Shape();
  points.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  s.closePath();
  return s;
};

/** The angle, around the y axis, that points the arm from the pivot to the platter's center. */
const towardCenter = Math.atan2(-(PLATTER_CENTER.z - PIVOT.z), PLATTER_CENTER.x - PIVOT.x);
export const REST_ANGLE = towardCenter - REST_OFFSET;

function buildCase(): Group {
  const g = new Group();
  const { w, l, h, wall, floor } = CASE;
  g.add(box("case", CAST, [w, floor, l], [0, floor / 2, 0]));
  const wallH = h - floor - 4;
  const y = floor + wallH / 2;
  g.add(box("case", CAST, [w, wallH, wall], [0, y, -l / 2 + wall / 2]));
  g.add(box("case", CAST, [w, wallH, wall], [0, y, l / 2 - wall / 2]));
  g.add(box("case", CAST, [wall, wallH, l - 2 * wall], [-w / 2 + wall / 2, y, 0]));
  g.add(box("case", CAST, [wall, wallH, l - 2 * wall], [w / 2 - wall / 2, y, 0]));
  return g;
}

function buildBoard(): Group {
  const g = new Group();
  g.add(box("board", PCB, [94, 1.6, 112], [0, -1.1, 14]));
  g.add(box("board", CHIP, [14, 1.2, 14], [-18, -2.5, 30]));
  g.add(box("board", CHIP, [10, 1, 7], [6, -2.4, 30]));
  g.add(box("board", CHIP, [9, 1, 9], [-20, -2.4, -10]));
  g.add(box("board", CHIP, [44, 3.6, 5], [12, -2.1, 68]));
  for (let i = 0; i < 7; i++) g.add(box("board", GOLD, [1.2, 0.3, 3], [-4 + i * 2.5, -4, 68]));
  return g;
}

/** The platters, hub, and clamp, which all turn together around the platter's center. */
function buildSpinner(): Group {
  const g = new Group();
  g.position.set(PLATTER_CENTER.x, 0, PLATTER_CENTER.z);
  for (const y of PLATTER.levels) {
    const platter = partMesh("platter", new CylinderGeometry(PLATTER.r, PLATTER.r, PLATTER.thick, 128), MIRROR);
    platter.position.y = y;
    g.add(platter);
  }
  const top = PLATTER.levels.at(-1)! + 3.2;
  const hub = partMesh("spindle", new CylinderGeometry(HUB_R, HUB_R, top - 4, 64), STEEL);
  hub.position.y = 4 + (top - 4) / 2;
  g.add(hub);
  const clamp = partMesh("spindle", new CylinderGeometry(15, 15, 1.2, 64), STEEL);
  clamp.position.y = top + 0.6;
  g.add(clamp);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const screw = partMesh("spindle", new CylinderGeometry(1.7, 1.7, 0.9, 16), NICKEL);
    screw.position.set(10 * Math.cos(a), top + 1.6, 10 * Math.sin(a));
    g.add(screw);
  }
  return g;
}

/** The arm, heads, and coil, which swing together around the pivot. The arm points along local +x. */
function buildActuator(): { group: Group; heads: Group[] } {
  const g = new Group();
  g.position.set(PIVOT.x, 0, PIVOT.z);
  const bearing = partMesh("arm", new CylinderGeometry(6, 6, 16, 48), ALUMINUM);
  bearing.position.y = 4 + 8;
  g.add(bearing);

  const blade = polygon([
    [0, -6],
    [ARM_LENGTH - 16, -2.4],
    [ARM_LENGTH - 16, 2.4],
    [0, 6],
  ]);
  blade.holes.push(new Path().absarc(18, 0, 2.2, 0, Math.PI * 2, false));
  const spring = polygon([
    [ARM_LENGTH - 18, -1.8],
    [ARM_LENGTH, -0.8],
    [ARM_LENGTH, 0.8],
    [ARM_LENGTH - 18, 1.8],
  ]);
  const heads: Group[] = [];
  for (const y of PLATTER.levels) {
    const surface = y + PLATTER.thick / 2;
    g.add(slab("arm", ALUMINUM, blade, 1.4, surface + 1.9));
    g.add(slab("arm", STEEL, spring, 0.3, surface + 1.2));
    const head = new Group();
    head.position.set(ARM_LENGTH, surface, 0);
    /** The slider pokes out past the spring's tip so the student can point at it from above. */
    head.add(box("head", CERAMIC, [3, 0.7, 2.4], [1.2, 0.4, 0]));
    head.add(box("head", GOLD, [0.3, 0.7, 2.4], [2.85, 0.4, 0]));
    g.add(head);
    heads.push(head);
  }

  const coil = polygon([
    [-6, -8],
    [-23, -12.5],
    [-23, 12.5],
    [-6, 8],
  ]);
  coil.holes.push(
    new Path()
      .moveTo(-9.5, -5.5)
      .lineTo(-9.5, 5.5)
      .lineTo(-19.5, 8.5)
      .lineTo(-19.5, -8.5)
      .lineTo(-9.5, -5.5),
  );
  g.add(slab("voiceCoil", COPPER, coil, 2.2, 10.9));
  return { group: g, heads };
}

/** The magnet plates above and below the coil. They stay still while the coil swings between them. */
function buildMagnets(): Group {
  const g = new Group();
  g.position.set(PIVOT.x, 0, PIVOT.z);
  g.rotation.y = REST_ANGLE;
  const plate = polygon([
    [-7, -12],
    [-27, -16],
    [-27, 16],
    [-7, 12],
  ]);
  g.add(slab("voiceCoil", NICKEL, plate, 2, 7.6));
  g.add(slab("voiceCoil", NICKEL, plate, 1.4, 14.6));
  return g;
}

export type Hdd = DriveModel & { readonly headPositions: () => Vector3[] };

export function buildHdd(): Hdd {
  const root = new Group();
  const spinner = buildSpinner();
  const { group: actuator, heads } = buildActuator();
  root.add(buildCase(), buildBoard(), spinner, actuator, buildMagnets());
  actuator.rotation.y = REST_ANGLE;
  root.position.y = -CASE.h / 2;
  return {
    root,
    tick: (seconds) => {
      spinner.rotation.y = -seconds * SHOWN_RPS * Math.PI * 2;
      actuator.rotation.y = REST_ANGLE + SWING * Math.sin(seconds * 1.3);
    },
    headPositions: () => {
      root.updateMatrixWorld(true);
      return heads.map((h) => h.getWorldPosition(new Vector3()).sub(root.position));
    },
  };
}
