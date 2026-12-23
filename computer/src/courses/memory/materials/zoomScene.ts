import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  Vector3,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { FINGER_W_MM, NOTCH, PARTS, STICK_MM, ZOOM_LEVELS, fingerXs } from "./stick";

export type ZoomState = { readonly level: number };
export type ZoomLabel =
  | "length"
  | "epoxy"
  | "die"
  | "banks"
  | "pads"
  | "wordLine"
  | "bitLine"
  | "senseAmps"
  | "cellWordLine"
  | "cellBitLine"
  | "transistor"
  | "capacitor";
export type ZoomPick = "focus";
export type ZoomModel = SceneModel<ZoomState, ZoomLabel, ZoomPick>;

/**
 * Five pictures, one per zoom level, each lying flat on the floor: x runs across, z toward the viewer, y up.
 * Each one is about FRAME_W wide. Level i + 1 is drawn `k` times bigger than the spot it fills on level i,
 * so a zoom scales level i up around that spot while level i + 1 grows out of it.
 */
const FRAME_W = 10;
const LAST = ZOOM_LEVELS.length - 1;
/** Seconds for a zoom of one level, and for each further level it passes. */
const ZOOM_S = { first: 0.9, more: 0.35 } as const;
const FOCUS_BAR = 0.05;

const COLOR = {
  coating: "#1d6b45",
  gold: "#e3b341",
  epoxy: "#26262d",
  die: "#5d6d96",
  bank: "#8193bf",
  bankEdge: "#4a587d",
  strip: "#46557c",
  pad: "#c9ced9",
} as const;

/** The stick at its real size: one scene unit is 1 / S0 mm. */
const S0 = FRAME_W / STICK_MM.w;
/** The chip package from `stick.ts`, drawn so it fills the picture's depth. */
const CHIP_MM = PARTS.chips[0]!.box.size;
const S1 = 4.4 / CHIP_MM.y;
/** A die of about 1 cm, as the lesson says. Its shape is not a real part's. */
const DIE = { w: 9.6, d: 5, t: 0.12 } as const;
const S2 = FRAME_W / DIE.w;
const DIE_IN_CHIP_Y = 0.3;
const BANK = { cols: 8, rows: 4, margin: 0.25, gap: 0.1, strip: 0.6, rise: 0.02, lines: 7 } as const;
const BANK_W = (DIE.w - 2 * BANK.margin - (BANK.cols - 1) * BANK.gap) / BANK.cols;
const BANK_D = (DIE.d - 2 * BANK.margin - 2 * BANK.gap - BANK.strip) / BANK.rows;
/** The bank the die level zooms into. */
const FOCUS_BANK = { row: 1, col: 2 } as const;

/**
 * One DRAM cell, in the units of the last level, which spans one cell's share of the array (`frame`).
 * Not to scale: a real capacitor is many times taller than it is wide.
 */
const CELL = {
  word: { z: -1.7, y: [0.7, 0.92], w: 0.45 },
  bit: { x: -3.85, y: [0, 0.24], w: 0.4 },
  transistor: { x: -0.8, w: 2.2, h: 0.65, d: 1.2, gate: 0.7 },
  cap: { x: 2.9, r: 0.95, h: 3.6, fill: 0.82 },
  frame: { w: 8.4, d: 5.6 },
} as const;
const CELL_RIGHT = CELL.cap.x + CELL.cap.r;

/** The array level: rows of cells along word lines, and bit lines that end at the sense amplifiers. One cell's share is `frame / k`. */
const ARRAY = { cols: 8, rows: 5, pitchX: CELL.frame.w / 7, pitchZ: CELL.frame.d / 7, k: 7 } as const;
const FOCUS_CELL = { col: 3, row: 2 } as const;
/** Which cells of the array hold a 1. The one the last level zooms into does. */
const charged = (col: number, row: number) => (col * 7 + row * 3) % 5 < 3;
const cellOrigin = (col: number, row: number) =>
  new Vector3((col - (ARRAY.cols - 1) / 2) * ARRAY.pitchX + 0.1, 0, (row - (ARRAY.rows - 1) / 2) * ARRAY.pitchZ - 0.3);
const wordZ = (row: number) => cellOrigin(0, row).z + CELL.word.z / ARRAY.k;
const bitX = (col: number) => cellOrigin(col, 0).x + CELL.bit.x / ARRAY.k;
/** The array's floor, with the sense amplifiers along its near edge. */
const ARRAY_BOX = (() => {
  const amps = cellOrigin(0, ARRAY.rows - 1).z + 0.45;
  return {
    x: [bitX(0) - 0.4, cellOrigin(ARRAY.cols - 1, 0).x + CELL_RIGHT / ARRAY.k + 0.3],
    z: [wordZ(0) - 0.3, amps + 0.45],
    amps,
  } as const;
})();

/** Where level i + 1 sits on level i: its center, its floor height there, and how much bigger level i + 1 is drawn. */
type Hop = { readonly at: Vector3; readonly k: number };

const chipCenterOnStick = (() => {
  const { min, size } = PARTS.chips[2]!.box;
  return new Vector3((min.x + size.x / 2 - STICK_MM.w / 2) * S0, STICK_MM.t * S0, (STICK_MM.h / 2 - (min.y + size.y / 2)) * S0);
})();
const bankCenter = (row: number, col: number) =>
  new Vector3(
    -DIE.w / 2 + BANK.margin + col * (BANK_W + BANK.gap) + BANK_W / 2,
    DIE.t + BANK.rise,
    -DIE.d / 2 + BANK.margin + row * (BANK_D + BANK.gap) + (row >= BANK.rows / 2 ? BANK.strip : 0) + BANK_D / 2,
  );

const HOPS: readonly Hop[] = [
  { at: chipCenterOnStick, k: S1 / S0 },
  { at: new Vector3(0, DIE_IN_CHIP_Y * S1, 0), k: S2 / S1 },
  { at: bankCenter(FOCUS_BANK.row, FOCUS_BANK.col).multiplyScalar(S2), k: 16 },
  { at: cellOrigin(FOCUS_CELL.col, FOCUS_CELL.row), k: ARRAY.k },
];

/** The size of the outlined box on each level but the last, in that level's units. */
const FOCUS_SIZE: readonly { w: number; d: number }[] = [
  { w: CHIP_MM.x * S0, d: CHIP_MM.y * S0 },
  { w: DIE.w * S1, d: DIE.d * S1 },
  { w: (ARRAY_BOX.x[1] - ARRAY_BOX.x[0]) / HOPS[2]!.k, d: (ARRAY_BOX.z[1] - ARRAY_BOX.z[0]) / HOPS[2]!.k },
  { w: ARRAY.pitchX, d: ARRAY.pitchZ },
];
const FOCUS_CENTER_OFFSET: readonly Vector3[] = [
  new Vector3(),
  new Vector3(),
  new Vector3((ARRAY_BOX.x[0] + ARRAY_BOX.x[1]) / 2 / HOPS[2]!.k, 0, (ARRAY_BOX.z[0] + ARRAY_BOX.z[1]) / 2 / HOPS[2]!.k),
  new Vector3(),
];
/** How high the outlined box floats, so it sits on top of what it marks, and how tall the block that takes clicks is. */
const FOCUS_Y: readonly number[] = [(STICK_MM.t + CHIP_MM.z) * S0, (DIE_IN_CHIP_Y + DIE.t + BANK.rise) * S1, (DIE.t + BANK.rise) * S2, 0.1];
const FOCUS_TOP: readonly number[] = [FOCUS_Y[0]! + 0.06, CHIP_MM.z * S1 + 0.02, FOCUS_Y[2]! + 0.06, CELL.cap.h / ARRAY.k + 0.02];

const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** The scale and offset that draw level `j` when the zoom stands at `z`, and how opaque it is. */
function levelPose(j: number, z: number): { scale: number; offset: Vector3; opacity: number } {
  const i = Math.min(Math.floor(z), LAST - 1);
  const f = z - i;
  const { at, k } = HOPS[i]!;
  const s = k ** f;
  /** Zooming about the point that stays put on screen, so the spot that grows lands in the middle. */
  const fixed = at.clone().multiplyScalar(k / (k - 1));
  const offset = fixed.clone().multiplyScalar(1 - s);
  const fade = smooth(0.15, 0.7, f);
  if (j === i) return { scale: s, offset, opacity: 1 - fade };
  if (j === i + 1) return { scale: s / k, offset: offset.addScaledVector(at, s), opacity: fade };
  return { scale: 1, offset: new Vector3(), opacity: 0 };
}

/** A material whose opacity follows its level's. `base` below 1 marks see-through parts such as the chip's plastic. */
type Faded = { material: MeshStandardMaterial; base: number };

function setOpacity(list: readonly Faded[], a: number) {
  for (const { material: m, base } of list) {
    const o = base * a;
    const see = o < 0.999;
    m.opacity = o;
    m.depthWrite = !see;
    if (m.transparent !== see) {
      m.transparent = see;
      m.needsUpdate = true;
    }
  }
}

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** A box from its extents on each axis. */
function block(material: Material, [x0, x1]: readonly number[], [y0, y1]: readonly number[], [z0, z1]: readonly number[]): Mesh {
  return mesh(new BoxGeometry(x1! - x0!, y1! - y0!, z1! - z0!), material, (x0! + x1!) / 2, (y0! + y1!) / 2, (z0! + z1!) / 2);
}

type Level = { root: Group; tags: Group; focus: Group | null; faded: Faded[]; anchors: Partial<Record<ZoomLabel, Anchor>> };
type Mat = (color: ColorRepresentation, roughness?: number, more?: Partial<MeshStandardMaterial>, base?: number) => MeshStandardMaterial;

/** A level's root, the group its labels hang on, and a maker for materials that fade with it. */
function newLevel(): Level & { mat: Mat } {
  const root = new Group();
  const tags = new Group();
  root.add(tags);
  const faded: Faded[] = [];
  const mat: Mat = (color, roughness = 0.7, more = {}, base = 1) => {
    const material = Object.assign(new MeshStandardMaterial({ color, roughness }), more);
    faded.push({ material, base });
    return material;
  };
  return { root, tags, focus: null, faded, anchors: {}, mat };
}

/** The die in mm, centered, its underside at y = 0: 32 banks in four rows, and the strip of control circuits and pads across its middle. */
function dieModel(mat: Mat): Group {
  const g = new Group();
  g.add(block(mat(COLOR.die, 0.5, { metalness: 0.2 }), [-DIE.w / 2, DIE.w / 2], [0, DIE.t], [-DIE.d / 2, DIE.d / 2]));
  const bank = mat(COLOR.bank, 0.45, { metalness: 0.15 });
  const edge = mat(COLOR.bankEdge, 0.5);
  const top = DIE.t + BANK.rise;
  const lines = new InstancedMesh(new BoxGeometry(BANK_W, 0.004, 0.025), mat(COLOR.die, 0.5), BANK.rows * BANK.cols * BANK.lines);
  const m = new Matrix4();
  let n = 0;
  for (let row = 0; row < BANK.rows; row++)
    for (let col = 0; col < BANK.cols; col++) {
      const c = bankCenter(row, col);
      g.add(block(bank, [c.x - BANK_W / 2, c.x + BANK_W / 2], [DIE.t, top], [c.z - BANK_D / 2, c.z + BANK_D / 2]));
      g.add(block(edge, [c.x - BANK_W / 2, c.x + BANK_W / 2], [DIE.t, top + 0.002], [c.z + BANK_D / 2 - 0.1, c.z + BANK_D / 2]));
      for (let l = 0; l < BANK.lines; l++)
        lines.setMatrixAt(n++, m.makeTranslation(c.x, top + 0.002, c.z - BANK_D / 2 + ((l + 0.5) * (BANK_D - 0.1)) / BANK.lines));
    }
  g.add(lines);
  const stripZ = bankCenter(1, 0).z + BANK_D / 2 + BANK.gap;
  g.add(block(mat(COLOR.strip, 0.5), [-DIE.w / 2 + BANK.margin, DIE.w / 2 - BANK.margin], [DIE.t, top], [stripZ, stripZ + BANK.strip - 2 * BANK.gap]));
  const pad = mat(COLOR.pad, 0.3, { metalness: 0.6 });
  const padGeometry = new BoxGeometry(0.14, 0.02, 0.14);
  const midZ = stripZ + BANK.strip / 2 - BANK.gap;
  for (let i = 0; i < 10; i++)
    for (const x0 of [-DIE.w / 2 + 0.55, DIE.w / 2 - 0.55 - 9 * 0.26]) g.add(mesh(padGeometry, pad, x0 + i * 0.26, top + 0.01, midZ));
  return g;
}

type CellMats = { silicon: Material; word: Material; bit: Material; wire: Material; shell: Material; charge: Material };

function cellMats(p: Palette, mat: Mat): CellMats {
  return {
    silicon: mat(p.muted.clone().lerp(p.panel, 0.35), 0.6),
    word: mat(p.accent2, 0.5),
    bit: mat(p.electron, 0.5),
    wire: mat(p.muted, 0.5, { metalness: 0.3 }),
    shell: mat(p.off, 0.3, {}, 0.55),
    charge: mat(p.accent, 0.4, { emissive: p.accent.clone(), emissiveIntensity: 0.25 }),
  };
}

/** One transistor and one capacitor, in cell units, without the word line and bit line it hangs on. */
function cellModel(m: CellMats, full: boolean): Group {
  const g = new Group();
  const { transistor: t, cap, word } = CELL;
  const [wy0, wy1] = word.y;
  g.add(block(m.silicon, [t.x - t.w / 2, t.x + t.w / 2], [0, t.h], [-t.d / 2, t.d / 2]));
  g.add(block(m.word, [t.x - t.gate / 2, t.x + t.gate / 2], [t.h, wy1], [-t.d / 2 - 0.02, t.d / 2 + 0.02]));
  g.add(block(m.word, [t.x - 0.13, t.x + 0.13], [wy0, wy1], [word.z, -t.d / 2]));
  g.add(block(m.wire, [CELL.bit.x, t.x - t.w / 2], [0, 0.16], [-0.11, 0.11]));
  g.add(block(m.wire, [t.x + t.w / 2, cap.x - cap.r + 0.05], [0, 0.16], [-0.11, 0.11]));
  const shell = mesh(new CylinderGeometry(cap.r, cap.r, cap.h, 32), m.shell, cap.x, cap.h / 2, 0);
  shell.name = "capacitor";
  shell.renderOrder = 1;
  g.add(shell);
  const fillH = cap.h * cap.fill;
  const fill = mesh(new CylinderGeometry(cap.r * 0.86, cap.r * 0.86, fillH, 32), m.charge, cap.x, 0.04 + fillH / 2, 0);
  fill.name = "charge";
  fill.visible = full;
  g.add(fill);
  return g;
}

/** The yellow box around the spot level i + 1 grows out of, and an unseen block over it that takes clicks. */
function focusMark(level: Level, i: number, color: Color): MeshStandardMaterial {
  const g = new Group();
  g.name = "focus";
  const { w, d } = FOCUS_SIZE[i]!;
  const c = HOPS[i]!.at.clone().add(FOCUS_CENTER_OFFSET[i]!);
  const y = FOCUS_Y[i]! + 0.01;
  const pad = 0.06;
  const [x0, x1, z0, z1] = [c.x - w / 2 - pad, c.x + w / 2 + pad, c.z - d / 2 - pad, c.z + d / 2 + pad];
  const b = FOCUS_BAR;
  const bar = new MeshStandardMaterial({ color, emissive: color.clone(), emissiveIntensity: 0.6, roughness: 0.6, transparent: true });
  /** Drawn after the chip's see-through plastic, so the box around the die inside it stays bright. */

  for (const [xs, zs] of [
    [[x0 - b, x1 + b], [z0 - b, z0]],
    [[x0 - b, x1 + b], [z1, z1 + b]],
    [[x0 - b, x0], [z0, z1]],
    [[x1, x1 + b], [z0, z1]],
  ] as const) {
    const side = block(bar, xs, [y, y + 0.03], zs);
    side.renderOrder = 2;
    g.add(side);
  }
  g.add(block(new MeshBasicMaterial({ visible: false }), [x0, x1], [0, FOCUS_TOP[i]!], [z0, z1]));
  level.root.add(g);
  level.focus = g;
  return bar;
}

function stickLevel(p: Palette): Level {
  const L = newLevel();
  const { w, h, t } = STICK_MM;
  /** Built in mm with the front face up: x along the stick, y up, and -z toward the far edge. */
  const mm = new Group();
  mm.scale.setScalar(S0);
  mm.position.set((-w / 2) * S0, 0, (h / 2) * S0);
  L.root.add(mm);
  const outline = new Shape()
    .moveTo(0, 0)
    .lineTo(NOTCH.min.x, 0)
    .lineTo(NOTCH.min.x, NOTCH.size.y)
    .lineTo(NOTCH.min.x + NOTCH.size.x, NOTCH.size.y)
    .lineTo(NOTCH.min.x + NOTCH.size.x, 0)
    .lineTo(w, 0)
    .lineTo(w, h)
    .lineTo(0, h)
    .closePath();
  const board = mesh(new ExtrudeGeometry(outline, { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2), L.mat(COLOR.coating, 0.55));
  board.name = "board";
  mm.add(board);

  const epoxy = L.mat(COLOR.epoxy, 0.5);
  const chips = new Group();
  chips.name = "chips";
  for (const { box } of PARTS.chips) {
    const geometry = new RoundedBoxGeometry(box.size.x, box.size.z, box.size.y, 2, 0.25);
    chips.add(mesh(geometry, epoxy, box.min.x + box.size.x / 2, t + box.size.z / 2, -(box.min.y + box.size.y / 2)));
  }
  const spd = PARTS.spd[0]!.box;
  mm.add(chips, mesh(new RoundedBoxGeometry(spd.size.x, spd.size.z, spd.size.y, 2, 0.15), epoxy, spd.min.x + spd.size.x / 2, t + spd.size.z / 2, -(spd.min.y + spd.size.y / 2)));

  const strip = PARTS.contacts[0]!.box;
  const xs = fingerXs(strip);
  const rise = 0.3;
  const fingers = new InstancedMesh(new BoxGeometry(FINGER_W_MM, 0.05, strip.size.y - rise), L.mat(COLOR.gold, 0.35, { metalness: 0.7 }), xs.length);
  const m = new Matrix4();
  xs.forEach((x, i) => fingers.setMatrixAt(i, m.makeTranslation(x + FINGER_W_MM / 2, t + 0.025, -(rise + (strip.size.y - rise) / 2))));
  fingers.name = "contacts";
  mm.add(fingers);

  /** A ruler past the far edge, as long as the stick. */
  const ruler = L.mat(p.muted, 0.6);
  const rz = -(h + 4);
  mm.add(block(ruler, [0, w], [t, t + 0.4], [rz - 0.3, rz + 0.3]));
  for (const x of [0, w]) mm.add(block(ruler, [x - 0.3, x + 0.3], [t, t + 0.4], [rz - 2, rz + 2]));
  L.anchors.length = anchor(L.tags, 0, (t + 0.4) * S0, (h / 2 + rz) * S0, "above");
  return L;
}

function chipLevel(): Level {
  const L = newLevel();
  const { x: w, y: d, z: t } = CHIP_MM;
  /** Drawn see-through, so the die shows. */
  const plastic = mesh(new RoundedBoxGeometry(w * S1, t * S1, d * S1, 3, 0.3 * S1), L.mat(COLOR.epoxy, 0.4, {}, 0.5), 0, (t * S1) / 2, 0);
  plastic.name = "package";
  plastic.renderOrder = 1;
  const die = dieModel(L.mat);
  die.name = "die-in-package";
  die.scale.setScalar(S1);
  die.position.y = DIE_IN_CHIP_Y * S1;
  L.root.add(plastic, die);
  L.anchors.epoxy = anchor(L.tags, (-w / 2) * S1, t * S1, (-d / 2 + 1.5) * S1, "left");
  L.anchors.die = anchor(L.tags, (DIE.w / 2) * S1, (DIE_IN_CHIP_Y + DIE.t) * S1, 0, "right");
  return L;
}

function dieLevel(): Level {
  const L = newLevel();
  const die = dieModel(L.mat);
  die.name = "banks";
  die.scale.setScalar(S2);
  L.root.add(die);
  L.anchors.banks = anchor(L.tags, 0, DIE.t * S2, (-DIE.d / 2) * S2, "above");
  L.anchors.pads = anchor(L.tags, 0, (DIE.t + BANK.rise) * S2, (bankCenter(1, 0).z + BANK_D / 2 + BANK.strip / 2) * S2, "center");
  return L;
}

function arrayLevel(p: Palette): Level {
  const L = newLevel();
  const k = ARRAY.k;
  const { x: [x0, x1], z: [zFar, zNear], amps: zAmp } = ARRAY_BOX;
  L.root.add(block(L.mat(p.panel.clone().lerp(new Color(COLOR.bank), 0.3), 0.8), [x0, x1], [-0.08, 0], [zFar, zNear]));
  const m = cellMats(p, L.mat);
  const cells = new Group();
  cells.name = "cells";
  for (let col = 0; col < ARRAY.cols; col++)
    for (let row = 0; row < ARRAY.rows; row++) {
      const c = cellModel(m, charged(col, row));
      c.scale.setScalar(1 / k);
      c.position.copy(cellOrigin(col, row));
      cells.add(c);
    }
  const { word, bit } = CELL;
  const words = new Group();
  words.name = "word-lines";
  for (let row = 0; row < ARRAY.rows; row++)
    words.add(block(m.word, [x0 + 0.1, x1 - 0.1], [word.y[0] / k, word.y[1] / k], [wordZ(row) - word.w / 2 / k, wordZ(row) + word.w / 2 / k]));
  const bits = new Group();
  bits.name = "bit-lines";
  for (let col = 0; col < ARRAY.cols; col++)
    bits.add(block(m.bit, [bitX(col) - bit.w / 2 / k, bitX(col) + bit.w / 2 / k], [bit.y[0] / k, bit.y[1] / k], [zFar + 0.1, zAmp]));
  const amps = block(L.mat(p.line, 0.6), [x0 + 0.1, x1 - 0.1], [0, 0.12], [zAmp, zAmp + 0.35]);
  amps.name = "sense-amplifiers";
  L.root.add(cells, words, bits, amps);
  L.anchors.wordLine = anchor(L.tags, x1 - 0.1, word.y[1] / k, wordZ(0), "right");
  L.anchors.bitLine = anchor(L.tags, bitX(0), bit.y[1] / k, zFar + 0.1, "above");
  L.anchors.senseAmps = anchor(L.tags, 0, 0.12, zAmp + 0.18, "center");
  return L;
}

function cellLevel(p: Palette): Level {
  const L = newLevel();
  const { frame, word, bit, transistor: t, cap } = CELL;
  L.root.add(block(L.mat(p.panel.clone().lerp(new Color(COLOR.bank), 0.3), 0.8), [-frame.w / 2, frame.w / 2], [-0.08 * ARRAY.k, 0], [-frame.d / 2, frame.d / 2]));
  const m = cellMats(p, L.mat);
  const cell = cellModel(m, true);
  cell.name = "one-cell";
  const wordLine = block(m.word, [-frame.w / 2, frame.w / 2], word.y, [word.z - word.w / 2, word.z + word.w / 2]);
  wordLine.name = "word-line";
  const bitLine = block(m.bit, [bit.x - bit.w / 2, bit.x + bit.w / 2], bit.y, [-frame.d / 2, frame.d / 2]);
  bitLine.name = "bit-line";
  L.root.add(cell, wordLine, bitLine);
  L.anchors.cellWordLine = anchor(L.tags, (bit.x + t.x) / 2, word.y[1], word.z, "above");
  L.anchors.cellBitLine = anchor(L.tags, bit.x, bit.y[1], frame.d / 2 - 0.4, "below");
  L.anchors.transistor = anchor(L.tags, t.x, t.h, t.d / 2, "below");
  L.anchors.capacitor = anchor(L.tags, cap.x + cap.r, cap.h * 0.55, 0, "right");
  return L;
}

export function buildZoom(palette: Palette): ZoomModel {
  const root = new Group();
  const levels = [stickLevel(palette), chipLevel(), dieLevel(), arrayLevel(palette), cellLevel(palette)];
  levels.forEach((l, i) => {
    l.root.name = ZOOM_LEVELS[i]!.id;
    root.add(l.root);
  });
  const bars = levels.slice(0, LAST).map((l, i) => focusMark(l, i, palette.warn));
  const anchors = Object.assign({}, ...levels.map((l) => l.anchors)) as Record<ZoomLabel, Anchor>;

  /** The zoom position, from 0 at the stick to LAST at the cell, eased in and out between `from` and `to`. */
  let zoom = { from: 0, to: 0, start: 0, z: 0 };
  let mark = 0;
  return {
    root,
    anchors,
    update({ level }, { t, dt, still }) {
      const target = Math.min(LAST, Math.max(0, level));
      if (still || dt === 0) zoom = { from: target, to: target, start: t, z: target };
      else if (target !== zoom.to) zoom = { from: zoom.z, to: target, start: t - dt, z: zoom.z };
      const span = Math.abs(zoom.to - zoom.from);
      const u = span === 0 ? 1 : Math.min(1, (t - zoom.start) / (ZOOM_S.first + ZOOM_S.more * (span - 1)));
      const z = zoom.from + (zoom.to - zoom.from) * smooth(0, 1, u);
      zoom.z = z;
      const settled = u === 1;
      mark = approach(mark, settled ? 1 : 0, dt, still, 6);
      levels.forEach((l, j) => {
        const pose = levelPose(j, z);
        l.root.scale.setScalar(pose.scale);
        l.root.position.copy(pose.offset);
        l.root.visible = pose.opacity > 0;
        setOpacity(l.faded, pose.opacity);
        l.tags.visible = settled && j === target;
        if (l.focus) l.focus.visible = settled && j === target;
      });
      for (const bar of bars) bar.opacity = mark;
      return !settled || (mark !== 0 && mark !== 1);
    },
    pick(hit) {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (o.name === "focus") return "focus";
      return null;
    },
  };
}
