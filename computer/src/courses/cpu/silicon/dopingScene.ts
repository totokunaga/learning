import { BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { anchor, approach, viewDirection, type Anchor, type Palette, type PaletteKey, type SceneModel, type View } from "../../../components/sceneModel";
import { DOPANT_SITES, LATTICE, type Hole, type Vec } from "./lattice";

export type Dopant = { readonly symbol: "P" | "B"; readonly color: PaletteKey };
export type DopingState = {
  readonly dopant: Dopant | null;
  readonly carrier: "electron" | "hole" | null;
  readonly battery: boolean;
  /** Shown only while `carrier` is "hole". */
  readonly holes: readonly Hole[];
};
export type DopingLabel = "si" | "dopant0" | "dopant1" | "dopant2" | "minus" | "plus";
export type DopingModel = SceneModel<DopingState, DopingLabel>;

export const DOPING_VIEW: View = { azimuth: 22, elevation: 18, orbit: { azimuth: 60, elevation: [0, 70] } };

/** Scene units per cubic cell. The block is drawn to scale, apart from the size of the balls. */
const UNIT = 2;
const SIZE = LATTICE.size.map((v) => v * UNIT) as unknown as Vec;
const ATOM_R = 0.19;
const BOND_R = 0.045;
const BONDED_R = 0.065;
const FREE_R = 0.11;
/** Where along a bond its two electrons sit. */
const SLOTS = [0.36, 0.64] as const;
const PLATE = { x: SIZE[0] / 2 + 0.6, thick: 0.12, pad: 0.2 };
const WIRE = { y: -SIZE[1] / 2 - 0.85, r: 0.035 };
const CELL = { half: 0.42, r: 0.2 };
const DIM = 0.3;
const HOP_S = 0.34;
/** Free electrons drift this fast toward + while the battery is connected, in scene units per second. */
const DRIFT = 0.6;
const WANDER = 0.45;
const SI = new Color("#8b9dc3");

const place = ([x, y, z]: Vec) => new Vector3(x * UNIT - SIZE[0] / 2, y * UNIT - SIZE[1] / 2, z * UNIT - SIZE[2] / 2);
const ATOMS = LATTICE.atoms.map(place);
const BONDS = LATTICE.bonds.map((b) => ({ from: place(b.from), to: place(b.to) }));
const slotAt = (bond: number, slot: 0 | 1, out = new Vector3()) => out.lerpVectors(BONDS[bond]!.from, BONDS[bond]!.to, SLOTS[slot]);

/** Free electrons start between atoms next to each phosphorus, and wander through the whole block. */
const FREE_START = DOPANT_SITES.map((site) => ATOMS[site]!.clone().add(new Vector3(0.5, 0.5, 0.5).multiplyScalar(UNIT / 4)));

const UP = new Vector3(0, 1, 0);
function rod(from: Vector3, to: Vector3, geometry: BufferGeometry, material: Material): Mesh {
  const m = new Mesh(geometry, material);
  m.position.lerpVectors(from, to, 0.5);
  m.scale.set(1, from.distanceTo(to), 1);
  m.quaternion.copy(new Quaternion().setFromUnitVectors(UP, to.clone().sub(from).normalize()));
  return m;
}

export function buildDoping(palette: Palette): DopingModel {
  const root = new Group();
  const standard = (color: Color, roughness = 0.55, more: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(new MeshStandardMaterial({ color, roughness }), more);

  const atomGeometry = new SphereGeometry(ATOM_R, 24, 16);
  const siMaterial = standard(SI.clone(), 0.5);
  const dopantMaterial = standard(SI.clone(), 0.45);
  const atoms = new Group();
  atoms.name = "atoms";
  const atomMeshes = ATOMS.map((at, i) => {
    const m = new Mesh(atomGeometry, DOPANT_SITES.includes(i) ? dopantMaterial : siMaterial);
    m.position.copy(at);
    atoms.add(m);
    return m;
  });
  const dopants = DOPANT_SITES.map((i) => atomMeshes[i]!);
  dopants.forEach((m, k) => (m.name = `dopant${k}`));

  const bondGeometry = new CylinderGeometry(BOND_R, BOND_R, 1, 8);
  const bondMaterial = standard(palette.line.clone().lerp(palette.muted, 0.45), 0.7);
  const bonds = new Group();
  bonds.name = "bonds";
  for (const { from, to } of BONDS) bonds.add(rod(from, to, bondGeometry, bondMaterial));

  /** Each bond's two shared electrons, dimmer than the free ones. */
  const electronGeometry = new SphereGeometry(BONDED_R, 12, 8);
  const bondedMaterial = standard(palette.electron.clone().lerp(palette.panel2, 0.45), 0.5);
  const bonded = new Group();
  bonded.name = "bonded";
  const slotMeshes = BONDS.map((_, b) =>
    SLOTS.map((_, s) => {
      const m = new Mesh(electronGeometry, bondedMaterial);
      slotAt(b, s as 0 | 1, m.position);
      bonded.add(m);
      return m;
    }),
  );

  const freeGeometry = new SphereGeometry(FREE_R, 16, 12);
  const freeMaterial = standard(palette.electron, 0.35, { emissive: palette.electron.clone(), emissiveIntensity: 0.55 });
  const free = new Group();
  free.name = "free";
  const freeOnes = FREE_START.map((start, i) => {
    const m = new Mesh(freeGeometry, freeMaterial);
    m.position.copy(start);
    free.add(m);
    return { mesh: m, start, x: start.x, seed: i * 2.1 };
  });

  /** A hole is a missing electron: an empty ring in the hole color, turned to face the starting camera. */
  const facing = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), viewDirection(DOPING_VIEW.azimuth, DOPING_VIEW.elevation));
  const ringGeometry = new TorusGeometry(BONDED_R * 1.5, 0.026, 8, 24);
  const holeMaterial = standard(palette.warn, 0.4, { emissive: palette.warn.clone(), emissiveIntensity: 0.5 });
  const holesGroup = new Group();
  holesGroup.name = "holes";
  const holeMeshes = DOPANT_SITES.map(() => {
    const ring = new Mesh(ringGeometry, holeMaterial);
    ring.quaternion.copy(facing);
    const hopper = new Mesh(electronGeometry, bondedMaterial);
    ring.name = "hole";
    hopper.name = "hopper";
    holesGroup.add(ring, hopper);
    return { ring, hopper, seen: -1, hopT: 1, hopFrom: new Vector3(), hopTo: new Vector3(), ringFrom: new Vector3() };
  });

  const battery = new Group();
  battery.name = "battery";
  const fade = (color: Color, roughness = 0.5) => standard(color, roughness, { transparent: true });
  const minusMaterial = fade(palette.bad);
  const plusMaterial = fade(palette.good);
  const wireMaterial = fade(palette.muted, 0.45);
  const cellMaterial = fade(palette.off.clone().lerp(palette.muted, 0.25));
  const plateGeometry = new BoxGeometry(PLATE.thick, SIZE[1] + 2 * PLATE.pad, SIZE[2] + 2 * PLATE.pad);
  const minus = new Mesh(plateGeometry, minusMaterial);
  minus.position.set(-PLATE.x, 0, 0);
  const plus = new Mesh(plateGeometry, plusMaterial);
  plus.position.set(PLATE.x, 0, 0);
  minus.name = "minus";
  plus.name = "plus";
  const wireGeometry = new CylinderGeometry(WIRE.r, WIRE.r, 1, 8);
  const bottom = -SIZE[1] / 2 - PLATE.pad;
  const path = (x: number, inner: number) => [new Vector3(x, bottom, 0), new Vector3(x, WIRE.y, 0), new Vector3(inner, WIRE.y, 0)];
  for (const [a, b, c] of [path(-PLATE.x, -CELL.half), path(PLATE.x, CELL.half)]) battery.add(rod(a!, b!, wireGeometry, wireMaterial), rod(b!, c!, wireGeometry, wireMaterial));
  const cell = rod(new Vector3(-CELL.half, WIRE.y, 0), new Vector3(CELL.half, WIRE.y, 0), new CylinderGeometry(CELL.r, CELL.r, 1, 20), cellMaterial);
  const nub = rod(new Vector3(CELL.half, WIRE.y, 0), new Vector3(CELL.half + 0.08, WIRE.y, 0), new CylinderGeometry(0.08, 0.08, 1, 12), plusMaterial);
  battery.add(minus, plus, cell, nub);

  root.add(atoms, bonds, bonded, free, holesGroup, battery);

  const plateTop = SIZE[1] / 2 + PLATE.pad;
  /** A plain silicon atom on the front top edge, between the first two dopants, so the labels stay apart. */
  const siSpot = new Vector3(-1.4, SIZE[1] / 2, SIZE[2] / 2);
  const siAtom = ATOMS.reduce((best, p, i) => (!DOPANT_SITES.includes(i) && p.distanceTo(siSpot) < ATOMS[best]!.distanceTo(siSpot) ? i : best), ATOMS.findIndex((_, i) => !DOPANT_SITES.includes(i)));
  const anchors: Record<DopingLabel, Anchor> = {
    si: anchor(atomMeshes[siAtom]!, 0, ATOM_R, 0, "above"),
    dopant0: anchor(dopants[0]!, 0, ATOM_R, 0, "above"),
    dopant1: anchor(dopants[1]!, 0, ATOM_R, 0, "above"),
    dopant2: anchor(dopants[2]!, 0, ATOM_R, 0, "above"),
    minus: anchor(minus, 0, plateTop, 0, "above"),
    plus: anchor(plus, 0, plateTop, 0, "above"),
  };

  let carrier: DopingState["carrier"] = null;
  const at = new Vector3();
  const spare = new Vector3();

  return {
    root,
    anchors,
    update({ dopant, carrier: kind, battery: on, holes }, { t, dt, still }) {
      dopantMaterial.color.copy(dopant ? palette[dopant.color] : SI);
      for (const m of [minusMaterial, plusMaterial, wireMaterial, cellMaterial]) m.opacity = approach(m.opacity, on ? 1 : DIM, dt, still, 10);
      let moving = minusMaterial.opacity !== (on ? 1 : DIM);

      free.visible = kind === "electron";
      if (kind !== carrier) for (const f of freeOnes) (f.x = f.start.x), f.mesh.position.copy(f.start);
      if (free.visible && !still) {
        const [lo, hi] = [-SIZE[0] / 2 + 0.1, SIZE[0] / 2 - 0.1];
        for (const f of freeOnes) {
          f.x += ((on ? DRIFT : 0) + WANDER * Math.sin(t * 0.8 + f.seed)) * dt;
          if (f.x > hi) f.x -= hi - lo;
          if (f.x < lo) f.x += hi - lo;
          f.mesh.position.set(f.x, f.start.y + 0.16 * Math.sin(t * 2.1 + f.seed * 3), f.start.z + 0.16 * Math.sin(t * 1.7 + f.seed * 2));
        }
        moving = true;
      }

      const shown = kind === "hole" ? holes : [];
      holesGroup.visible = shown.length > 0;
      for (const row of slotMeshes) for (const m of row) m.visible = true;
      holeMeshes.forEach((h, i) => {
        const hole = shown[i];
        h.ring.visible = h.hopper.visible = false;
        if (!hole) {
          h.seen = -1;
          return;
        }
        const target = slotAt(hole.bond, hole.slot, at);
        if (hole.hop !== h.seen) {
          const hops = h.seen >= 0 && hole.from !== null && !still;
          h.ringFrom.copy(hops ? h.ring.position : target);
          h.hopFrom.copy(target);
          h.hopTo.copy(h.ring.position);
          h.hopT = hops ? 0 : 1;
          h.seen = hole.hop;
        }
        h.hopT = still ? 1 : Math.min(1, h.hopT + dt / HOP_S);
        const e = h.hopT < 0.5 ? 2 * h.hopT * h.hopT : 1 - (-2 * h.hopT + 2) ** 2 / 2;
        h.ring.position.lerpVectors(h.ringFrom, target, Math.min(1, e / 0.88));
        h.ring.visible = true;
        slotMeshes[hole.bond]![hole.slot]!.visible = false;
        if (h.hopT < 1) {
          /** The neighbor's electron slides over and fills the old hole, which shows again only once it lands. */
          h.hopper.visible = h.hopT < 0.88;
          h.hopper.position.lerpVectors(h.hopFrom, h.hopTo, e);
          const old = hole.from!;
          for (const s of [0, 1] as const) if (slotAt(old, s, spare).distanceTo(h.hopTo) < 1e-6) slotMeshes[old]![s]!.visible = false;
          moving = true;
        }
      });
      carrier = kind;
      return moving;
    },
  };
}
