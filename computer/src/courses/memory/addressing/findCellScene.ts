import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Color,
  type Material,
  type Object3D,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { BANKS, COLS, READ_STEPS, ROWS, joinAddress, readCell, storedBit, type ReadStep } from "./logic";

export type FindCellState = { readonly address: number; readonly step: number };
export type FindCellLabel = "bank0" | "bank1" | "decoder" | "row" | "buffer" | "col" | "outLeft" | "outRight";
/** A click on a cell picks that cell's address. */
export type FindCellPick = `${number}`;
export type FindCellModel = SceneModel<FindCellState, FindCellLabel, FindCellPick>;

/**
 * The toy chip's two banks side by side on the floor: x across, z toward the viewer, y up. Not to scale.
 * In each bank, word lines run across under each row of cells and bit lines run down each column to the row buffer.
 * Bank 0 has its row decoder on the left and bank 1 on the right, like mirror images.
 */
const ROW_Z0 = -4;
const BUFFER_Z = ROW_Z0 + ROWS + 0.6;
const SELECT_Z = [BUFFER_Z + 0.45, BUFFER_Z + 1.55] as const;
const OUT_Z = BUFFER_Z + 2.05;
const CELL = { r: 0.3, h: 0.55 } as const;
const WORD_Y = [0, 0.05] as const;
const BIT_Y = [0.06, 0.11] as const;
const LINE_W = 0.08;
const SLOT = { w: 0.8, h: 0.22, d: 0.8 } as const;
const FADED_BANK = 0.3;
const FADED_SLOT = 0.35;
/** Seconds each step's motion takes. */
const TAKES: Partial<Record<ReadStep, number>> = { row: 0.5, copy: 0.6, column: 0.4, done: 0.3 };

const colX = (bank: number, col: number) => (bank === 0 ? -8.1 : 1.1) + col;
const decoderX = (bank: number) => (bank === 0 ? colX(0, 0) - 1 : colX(1, COLS - 1) + 1);
const bankSpan = (bank: number) => (bank === 0 ? ([-9.6, -0.6] as const) : ([0.6, 9.6] as const));
const rowZ = (row: number) => ROW_Z0 + row;
const step = (s: ReadStep) => READ_STEPS.indexOf(s);
const ease = (u: number) => u * u * (3 - 2 * u);

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

function block(material: Material, [x0, x1]: readonly number[], [y0, y1]: readonly number[], [z0, z1]: readonly number[]): Mesh {
  return mesh(new BoxGeometry(x1! - x0!, y1! - y0!, z1! - z0!), material, (x0! + x1!) / 2, (y0! + y1!) / 2, (z0! + z1!) / 2);
}

/** A material that can fade, remembering how opaque it is when not faded. */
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

type Bank = { root: Group; faded: Faded[]; edge: MeshStandardMaterial; fade: number };

function bankModel(bank: number, p: Palette): Bank {
  const root = new Group();
  root.name = `bank-${bank}`;
  const faded: Faded[] = [];
  const mat = (color: Color, roughness = 0.6, more: Partial<MeshStandardMaterial> = {}, base = 1) => {
    const m = Object.assign(new MeshStandardMaterial({ color, roughness }), more);
    faded.push({ material: m, base });
    return m;
  };
  const [x0, x1] = bankSpan(bank);
  const z0 = rowZ(0) - 0.6;
  const z1 = BUFFER_Z + 0.55;
  root.add(block(mat(p.panel.clone().lerp(p.line, 0.5), 0.85), [x0, x1], [-0.1, 0], [z0, z1]));
  const edge = mat(p.line.clone(), 0.6);
  const e = 0.06;
  for (const [xs, zs] of [
    [[x0, x1], [z0, z0 + e]],
    [[x0, x1], [z1 - e, z1]],
    [[x0, x0 + e], [z0, z1]],
    [[x1 - e, x1], [z0, z1]],
  ] as const)
    root.add(block(edge, xs, [0, 0.04], zs));

  const word = mat(p.muted.clone().lerp(p.panel, 0.4), 0.6);
  const bit = mat(p.electron.clone().lerp(p.panel, 0.45), 0.6);
  const [w0, w1] = bank === 0 ? [decoderX(0) + 0.4, colX(0, COLS - 1) + 0.4] : [colX(1, 0) - 0.4, decoderX(1) - 0.4];
  for (let row = 0; row < ROWS; row++) root.add(block(word, [w0, w1], WORD_Y, [rowZ(row) - LINE_W / 2, rowZ(row) + LINE_W / 2]));
  for (let col = 0; col < COLS; col++)
    root.add(block(bit, [colX(bank, col) - LINE_W / 2, colX(bank, col) + LINE_W / 2], BIT_Y, [rowZ(0) - 0.3, BUFFER_Z - SLOT.d / 2]));

  const decoder = block(mat(p.panel2.clone().lerp(p.muted, 0.25), 0.6), [decoderX(bank) - 0.4, decoderX(bank) + 0.4], [0, 0.12], [rowZ(0) - 0.45, rowZ(ROWS - 1) + 0.45]);
  decoder.name = "row-decoder";
  root.add(decoder);

  /** Glass, so an empty cell reads as empty and a charged one shows its charge. */
  const shell = mat(p.muted.clone(), 0.3, {}, 0.3);
  const charge = mat(p.electron.clone(), 0.4, { emissive: p.electron.clone(), emissiveIntensity: 0.3 });
  const shellGeometry = new CylinderGeometry(CELL.r, CELL.r, CELL.h, 20);
  const chargeGeometry = new CylinderGeometry(CELL.r * 0.8, CELL.r * 0.8, CELL.h * 0.8, 20);
  const cells = new Group();
  cells.name = "cells";
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++) {
      const x = colX(bank, col);
      const z = rowZ(row);
      const cell = mesh(shellGeometry, shell, x, BIT_Y[1] + CELL.h / 2, z);
      cell.userData.address = joinAddress({ bank, row, col });
      cell.renderOrder = 1;
      cells.add(cell);
      if (storedBit({ bank, row, col })) {
        const fill = mesh(chargeGeometry, charge, x, BIT_Y[1] + CELL.h * 0.42, z);
        fill.name = "charge";
        fill.userData.address = cell.userData.address;
        cells.add(fill);
      }
    }
  root.add(cells);

  const slot = mat(p.panel.clone().lerp(p.line, 0.3), 0.6, {}, 0.7);
  const buffer = new Group();
  buffer.name = "row-buffer";
  for (let col = 0; col < COLS; col++)
    buffer.add(block(slot, [colX(bank, col) - SLOT.w / 2, colX(bank, col) + SLOT.w / 2], [0, 0.05], [BUFFER_Z - SLOT.d / 2, BUFFER_Z + SLOT.d / 2]));
  root.add(buffer);
  return { root, faded, edge, fade: 1 };
}

export function buildFindCell(palette: Palette): FindCellModel {
  const p = palette;
  const root = new Group();
  const banks = Array.from({ length: BANKS }, (_, b) => bankModel(b, p));
  root.add(...banks.map((b) => b.root));

  /** What lights up on the bank that does the read. It moves to that bank. */
  const lit = new Group();
  lit.name = "read";
  const standard = (color: Color, more: Partial<MeshStandardMaterial> = {}) => Object.assign(new MeshStandardMaterial({ color: color.clone(), roughness: 0.5 }), more);
  const glow = (color: Color, strength = 0.4) => standard(color, { emissive: color.clone(), emissiveIntensity: strength });

  const decoderSlot = block(glow(p.accent), [-0.36, 0.36], [0.12, 0.17], [-0.4, 0.4]);
  decoderSlot.name = "decoder-slot";
  /** Grows from the decoder along the row. Its geometry starts at x = 0 so scaling x stretches it outward. */
  const wordLength = COLS;
  const wordLine = mesh(new BoxGeometry(wordLength, 0.06, LINE_W * 2).translate(wordLength / 2, 0, 0), glow(p.accent, 0.5));
  wordLine.name = "word-line";
  const blobMaterial = glow(p.electron, 0.6);
  const blobs = Array.from({ length: COLS }, () => mesh(new SphereGeometry(0.16, 14, 10), blobMaterial));
  const copies = new Group();
  copies.name = "copies";
  copies.add(...blobs);
  /** The row buffer's copy of the row: one bit per slot, charged or not, like the cells it came from. */
  const fills = Array.from({ length: COLS }, () => {
    const m = standard(p.off, { emissive: p.electron.clone(), emissiveIntensity: 0 });
    return { m, mesh: block(m, [-SLOT.w / 2 + 0.04, SLOT.w / 2 - 0.04], [0.05, SLOT.h], [-SLOT.d / 2 + 0.04, SLOT.d / 2 - 0.04]), fade: 1 };
  });
  const filled = new Group();
  filled.name = "buffer-bits";
  filled.add(...fills.map((f) => f.mesh));
  const colMaterial = glow(p.accent2, 0.5);
  const target = mesh(new TorusGeometry(CELL.r + 0.12, 0.05, 8, 32).rotateX(Math.PI / 2), standard(p.accent2, { emissive: p.accent2.clone(), emissiveIntensity: 0.5, transparent: true }));
  target.name = "target";
  const slotRing = mesh(new TorusGeometry(0.52, 0.05, 8, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4), colMaterial);
  slotRing.name = "selected-slot";
  const selectLength = SELECT_Z[1] - SELECT_Z[0];
  const select = mesh(new BoxGeometry(LINE_W * 2, 0.06, selectLength).translate(0, 0, selectLength / 2), colMaterial);
  select.name = "column-select";
  const outFill = standard(p.off);
  const out = new Group();
  out.name = "bit-out";
  out.add(mesh(new TorusGeometry(0.45, 0.06, 10, 32).rotateX(Math.PI / 2), colMaterial), mesh(new CylinderGeometry(0.4, 0.4, 0.14, 32), outFill));
  lit.add(decoderSlot, wordLine, copies, filled, target, slotRing, select, out);
  root.add(lit);
  /** Where the moving parts first stand, so the camera frames the row buffer and the bit that comes out. `update` moves them. */
  for (const f of fills) f.mesh.position.z = BUFFER_Z;
  select.position.z = SELECT_Z[0];
  out.position.z = OUT_Z;

  const outToward = [new Group(), new Group()] as const;
  out.add(...outToward);
  const [b0, b1] = [bankSpan(0), bankSpan(1)];
  /** The labels on the reading bank's parts move to that bank. */
  const anchors: Record<FindCellLabel, Anchor> = {
    bank0: anchor(root, (b0[0] + b0[1]) / 2, 0, rowZ(0) - 0.6, "above"),
    bank1: anchor(root, (b1[0] + b1[1]) / 2, 0, rowZ(0) - 0.6, "above"),
    decoder: anchor(lit, 0, 0.12, rowZ(0) - 0.45, "above"),
    row: anchor(lit, 0, 0.17, 0, "center"),
    buffer: anchor(lit, 0, 0, BUFFER_Z + 0.55, "below"),
    col: anchor(lit, 0, 0, OUT_Z + 0.5, "below"),
    /** The bit's label points toward the middle of the chip, away from the row buffer's label. */
    outLeft: anchor(outToward[0], -0.5, 0.07, 0, "left"),
    outRight: anchor(outToward[1], 0.5, 0.07, 0, "right"),
  };

  /** When the address or the step last changed, in clock seconds. */
  let since = { address: -1, step: -1, t: 0 };
  return {
    root,
    anchors,
    update({ address, step: now }, { t, dt, still }) {
      if (dt === 0) since = { address, step: now, t: -Infinity };
      else if (address !== since.address || now !== since.step) since = { address, step: now, t: t - dt };
      const elapsed = still ? Infinity : t - since.t;
      const { at, rowBuffer, bit } = readCell(address);
      const reached = (s: ReadStep) => now >= step(s);
      const progress = (s: ReadStep) => (now > step(s) ? 1 : now === step(s) ? Math.min(1, elapsed / TAKES[s]!) : 0);
      let moving = false;

      banks.forEach((b, i) => {
        const chosen = i === at.bank;
        b.fade = approach(b.fade, reached("bank") && !chosen ? FADED_BANK : 1, dt, still, 6);
        moving ||= b.fade !== FADED_BANK && b.fade !== 1;
        setOpacity(b.faded, b.fade);
        b.edge.color.copy(chosen && reached("bank") ? p.warn : p.line);
      });

      const x = (col: number) => colX(at.bank, col);
      decoderSlot.position.set(decoderX(at.bank), 0, rowZ(at.row));
      decoderSlot.visible = reached("row");
      const grow = ease(progress("row"));
      wordLine.visible = grow > 0;
      wordLine.position.set(at.bank === 0 ? decoderX(0) + 0.4 : decoderX(1) - 0.4, 0.06, rowZ(at.row));
      wordLine.scale.x = Math.max(grow, 1e-4) * (at.bank === 0 ? 1 : -1);
      anchors.decoder.at.position.x = decoderX(at.bank);
      anchors.row.at.position.set(decoderX(at.bank), 0.17, rowZ(at.row));
      anchors.buffer.at.position.x = bankSpan(at.bank)[at.bank === 0 ? 0 : 1] + (at.bank === 0 ? 1 : -1);

      const copy = progress("copy");
      copies.visible = now === step("copy") && copy < 1;
      blobs.forEach((o, col) => o.position.set(x(col), 0.3, rowZ(at.row) + (BUFFER_Z - rowZ(at.row)) * ease(copy)));
      filled.visible = copy === 1;
      const picking = reached("column");
      fills.forEach((f, col) => {
        const charged = rowBuffer[col] === 1;
        f.mesh.position.set(x(col), 0, BUFFER_Z);
        f.m.color.copy(charged ? p.electron : p.off);
        f.m.emissiveIntensity = charged ? 0.3 : 0;
        f.fade = approach(f.fade, picking && col !== at.col ? FADED_SLOT : 1, dt, still, 6);
        moving ||= f.fade !== FADED_SLOT && f.fade !== 1;
        setOpacity([{ material: f.m, base: 1 }], f.fade);
      });

      target.position.set(x(at.col), BIT_Y[1] + 0.02, rowZ(at.row));
      (target.material as MeshStandardMaterial).opacity = picking ? 1 : 0.55;
      slotRing.visible = picking;
      slotRing.position.set(x(at.col), SLOT.h, BUFFER_Z);
      const reach = ease(progress("column"));
      select.visible = reach > 0;
      select.scale.z = Math.max(reach, 1e-4);
      select.position.set(x(at.col), 0.03, SELECT_Z[0]);
      const pop = ease(progress("done"));
      out.visible = reached("done");
      outToward[0].visible = at.bank === 1;
      outToward[1].visible = at.bank === 0;
      out.scale.setScalar(0.4 + 0.6 * pop);
      out.position.set(x(at.col), 0.07, OUT_Z);
      outFill.color.copy(bit ? p.electron : p.off);
      anchors.col.at.position.set(x(at.col), 0, OUT_Z + 0.5);

      const take = TAKES[READ_STEPS[now]!];
      return moving || (take !== undefined && elapsed < take);
    },
    pick(hit) {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (typeof o.userData.address === "number") return `${o.userData.address}`;
      return null;
    },
  };
}
