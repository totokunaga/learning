import {
  BoxGeometry,
  BufferGeometry,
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
  PlaneGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";

export type LayersState = { readonly layers: number };
export type LayersLabel = "holes" | "wafer" | "inset" | "cell";
export type LayersModel = SceneModel<LayersState, LayersLabel>;

/**
 * A piece of a 3D NAND chip: word line plates stacked on a wafer, with channel holes etched down through all of them.
 * Not to scale: the stack is drawn the same height for every layer count. x runs along the plates, y is up from the
 * wafer, and the front face, cut through the first row of holes, looks toward +z.
 */
export const STACK = { w: 5, d: 2, full: 3.2, planar: 0.25 } as const;
export const MAX_LAYERS = 321;
/** Plates fill this share of each layer's height. The rest is the insulator between them. */
const PLATE_FILL = 0.55;
export const HOLES = { cols: 6, rows: 3, r: 0.16, poke: 0.12 } as const;
const FRONT = STACK.d / 2;
const ROW_PITCH = 0.7;
const holeX = (c: number) => -STACK.w / 2 + 0.5 + (c * (STACK.w - 1)) / (HOLES.cols - 1);
const holeZ = (r: number) => FRONT - r * ROW_PITCH;
const WAFER = { margin: 0.3, thick: 0.35 };
/** Every 3D stack gets a magnified corner, since its plates soon get thinner than a pixel. A planar chip has nothing to magnify. */
export const INSET_FROM_LAYERS = 2;
const INSET = { x: STACK.w / 2 + 1.8, y: 1.0, w: 1.4, h: 1.6, d: 0.8, plates: 7, r: 0.25, cellPlate: 3 };
const EASE_PER_S = 3;

const PLATE = new Color("#64748b");

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** The back half of a unit-tall hole, with its flat cut face toward +z, standing on y = 0. */
function cutHole(r: number): BufferGeometry[] {
  return [
    new CylinderGeometry(r, r, 1, 24, 1, false, Math.PI / 2, Math.PI).translate(0, 0.5, 0),
    new PlaneGeometry(2 * r, 1).translate(0, 0.5, 0.002),
  ];
}

export function buildLayers(palette: Palette): LayersModel {
  const root = new Group();
  const standard = (color: Color, roughness = 0.7, more: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(new MeshStandardMaterial({ color, roughness }), more);

  const waferGeometry = new BoxGeometry(STACK.w + 2 * WAFER.margin, WAFER.thick, STACK.d + 2 * WAFER.margin).translate(0, -WAFER.thick / 2, 0);
  const wafer = mesh(waferGeometry, standard(palette.panel2.clone().lerp(palette.warn, 0.35), 0.85));
  wafer.add(new LineSegments(new EdgesGeometry(waferGeometry), new LineBasicMaterial({ color: palette.warn, transparent: true, opacity: 0.6 })));

  const plateMaterial = standard(PLATE, 0.5, { metalness: 0.3 });
  const plates = new InstancedMesh(new BoxGeometry(STACK.w, 1, STACK.d), plateMaterial, MAX_LAYERS);
  /** The plate count and spacing change with the state, so the bounds computed at build time would cull wrongly. */
  plates.frustumCulled = false;

  const holeMaterial = standard(palette.accent2, 0.45, { emissive: palette.accent2.clone(), emissiveIntensity: 0.15 });
  const hole = new CylinderGeometry(HOLES.r, HOLES.r, 1, 20).translate(0, 0.5, 0);
  const [cutSide, cutFace] = cutHole(HOLES.r);
  const holes = new Group();
  for (let r = 0; r < HOLES.rows; r++)
    for (let c = 0; c < HOLES.cols; c++) {
      const pillar = new Group();
      pillar.position.set(holeX(c), 0, holeZ(r));
      if (r === 0) pillar.add(new Mesh(cutSide, holeMaterial), new Mesh(cutFace, holeMaterial));
      else pillar.add(new Mesh(hole, holeMaterial));
      holes.add(pillar);
    }

  /** A corner of the stack at the size it would need to show each plate, linked to the spot it magnifies. */
  const inset = new Group();
  inset.position.set(INSET.x, INSET.y, FRONT - INSET.d / 2);
  const insetPitch = INSET.h / INSET.plates;
  const insetPlate = new BoxGeometry(INSET.w, insetPitch * PLATE_FILL, INSET.d);
  for (let i = 0; i < INSET.plates; i++) inset.add(mesh(insetPlate, plateMaterial, 0, (i + 0.5) * insetPitch, 0));
  const [bigSide, bigFace] = cutHole(INSET.r);
  for (const g of [bigSide, bigFace]) {
    const m = mesh(g!, holeMaterial, 0, 0, INSET.d / 2);
    m.scale.y = INSET.h + 0.1;
    inset.add(m);
  }
  const cellY = (INSET.cellPlate + 0.5) * insetPitch;
  const cell = mesh(new TorusGeometry(INSET.r + 0.06, 0.035, 10, 40).rotateX(Math.PI / 2), standard(palette.accent, 0.4, { emissive: palette.accent.clone(), emissiveIntensity: 0.5 }), 0, cellY, INSET.d / 2);
  inset.add(cell);

  const lineMaterial = new LineBasicMaterial({ color: palette.text, transparent: true, opacity: 0.55 });
  const spot = { x: holeX(HOLES.cols - 1), y: STACK.full - 0.3, w: 0.5, h: 0.45 };
  const spotFrame = new LineSegments(new EdgesGeometry(new BoxGeometry(spot.w, spot.h, 0.01)), lineMaterial);
  spotFrame.position.set(spot.x, spot.y, FRONT + 0.01);
  const insetLeft = INSET.x - INSET.w / 2;
  const links = new LineSegments(
    new BufferGeometry().setFromPoints([
      new Vector3(spot.x + spot.w / 2, spot.y + spot.h / 2, FRONT + 0.01),
      new Vector3(insetLeft, INSET.y + INSET.h, FRONT),
      new Vector3(spot.x + spot.w / 2, spot.y - spot.h / 2, FRONT + 0.01),
      new Vector3(insetLeft, INSET.y, FRONT),
    ]),
    lineMaterial,
  );
  const magnifier = new Group();
  magnifier.add(inset, spotFrame, links);

  const named = { wafer, plates, holes, inset, cell, magnifier };
  for (const [name, o] of Object.entries(named)) o.name = name;
  root.add(wafer, plates, holes, magnifier);

  const anchors: Record<LayersLabel, Anchor> = {
    holes: anchor(root, holeX(1), STACK.full + HOLES.poke, FRONT, "above"),
    wafer: anchor(root, 0, -WAFER.thick, FRONT + WAFER.margin, "below"),
    inset: anchor(inset, 0, 0, INSET.d / 2, "below"),
    cell: anchor(inset, INSET.r + 0.1, cellY, INSET.d / 2 + 0.05, "right"),
  };

  let shown = MAX_LAYERS;
  let height: number = STACK.full;
  const matrix = new Matrix4();

  /** Lays out `count` plates over `h`, and runs every hole from the wafer to just above the top plate. */
  const pose = (count: number, h: number) => {
    const pitch = h / count;
    for (let i = 0; i < count; i++) plates.setMatrixAt(i, matrix.makeScale(1, pitch * PLATE_FILL, 1).setPosition(0, (i + 0.5) * pitch, 0));
    plates.count = count;
    plates.instanceMatrix.needsUpdate = true;
    for (const pillar of holes.children) pillar.scale.y = h + HOLES.poke;
    anchors.holes.at.position.y = h + HOLES.poke;
  };
  pose(shown, height);

  return {
    root,
    anchors,
    update({ layers }, { dt, still }) {
      const target = Math.min(Math.max(1, Math.round(layers)), MAX_LAYERS);
      shown = approach(shown, target, dt, still, EASE_PER_S);
      height = approach(height, target === 1 ? STACK.planar : STACK.full, dt, still, EASE_PER_S);
      pose(Math.max(1, Math.round(shown)), height);
      magnifier.visible = target >= INSET_FROM_LAYERS;
      return shown !== target || height !== (target === 1 ? STACK.planar : STACK.full);
    },
  };
}
