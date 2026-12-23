import {
  Box3,
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  SphereGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three";
import { anchor, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { THINGS, niceLength, viewNm, type ThingId } from "./sizes";

export type ScaleState = { readonly z: number };
export type ScaleLabel = ThingId | "bar";
export type ScaleModel = SceneModel<ScaleState, ScaleLabel>;

/** The frame in scene units, at the depth of the thing in focus. The view's width always spans `FRAME.w`. */
export const FRAME = { w: 16, h: 9 } as const;

/** How much of the view's width a thing fills when the camera centers on it. The hair fills this much at the start. */
const HOME_SHARE = 0.32;
/** Things narrower than this share of the view are under a pixel, so they are hidden. */
const SHOWN_FROM = 0.0019;
const LABEL_FROM = 0.012;
/** A thing wider than the view fades out between these shares, as it grows past the frame. */
const FADE = { from: 1.085, to: 2.17 } as const;
const BAR = { x: -FRAME.w / 2 + 0.5, y: -FRAME.h / 2 + 0.5, thick: 0.06, tick: 0.28 } as const;

/** A thing drawn with its measured size as 1 unit, centered on its own origin. `sits: "in"` puts it in the surface it rests on, as an atom of that surface. */
type Shape = { readonly body: Group; readonly sits: "on" | "in" };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function solid(geometry: BufferGeometry, material: Material): Mesh {
  return new Mesh(geometry, material);
}

/** A hair 80 µm thick and 3 times as long, lying along x. Its surface has overlapping cuticle scales, like roof tiles. */
function hair(material: Material): Shape {
  const length = 3;
  const scales = 36;
  const step = length / scales;
  const points = [new Vector2(0, -length / 2), new Vector2(0.486, -length / 2)];
  for (let k = 0; k < scales; k++) {
    const y = -length / 2 + k * step;
    points.push(new Vector2(0.486, y + 0.002), new Vector2(0.5, y + step - 0.002));
  }
  points.push(new Vector2(0, length / 2));
  const body = new Group().add(solid(new LatheGeometry(points, 72).rotateZ(-Math.PI / 2), material));
  return { body, sits: "on" };
}

/**
 * A red blood cell: a disc 7 µm across, about 2.4 µm thick at the rim and 0.9 µm at the dimpled center.
 * Its half-thickness at a fraction `x` of the radius is √(1 − x²)(c0 + c2·x²). Tilted back so the dimple shows.
 */
function cell(material: Material): Shape {
  const c0 = 0.9 / 2 / 7;
  const c2 = 0.34;
  const half = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (c0 + c2 * x * x);
  const steps = 40;
  const xs = Array.from({ length: steps + 1 }, (_, i) => Math.sin(((i / steps) * Math.PI) / 2));
  const points = [...xs.map((x) => new Vector2(0.5 * x, -half(x))), ...xs.slice(0, -1).reverse().map((x) => new Vector2(0.5 * x, half(x)))];
  const body = new Group().add(solid(new LatheGeometry(points, 64).rotateX(0.6), material));
  return { body, sits: "on" };
}

/** A rod-shaped bacterium, 1 µm long and 0.5 µm wide, lying along x. */
function bacterium(material: Material): Shape {
  const body = new Group().add(solid(new CapsuleGeometry(0.25, 0.5, 8, 24).rotateZ(Math.PI / 2), material));
  return { body, sits: "on" };
}

/** A virus 100 nm across, counting the spike proteins that stand out from its shell. Two spikes point along x, so it is exactly 1 unit wide. */
function virus(material: Material): Shape {
  const body = new Group().add(solid(new SphereGeometry(0.38, 32, 24), material));
  const stalk = new CylinderGeometry(0.012, 0.02, 0.09, 8).translate(0, 0.38 + 0.045, 0);
  const head = new SphereGeometry(0.03, 10, 8).translate(0, 0.47, 0);
  const count = 42;
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const along = 1 - (2 * i) / (count - 1);
    const around = Math.sqrt(1 - along * along);
    const turn = i * Math.PI * (3 - Math.sqrt(5));
    const dir = new Vector3(along, around * Math.cos(turn), around * Math.sin(turn));
    const spin = new Quaternion().setFromUnitVectors(up, dir);
    for (const g of [stalk, head]) body.add(solid(g, material).applyQuaternion(spin));
  }
  return { body, sits: "on" };
}

/** Silicon atoms on a crystal face sit about 0.38 nm apart. */
const SURFACE_PITCH_NM = 0.384;

/** The smallest part printed in a transistor: a block of silicon 5 nm wide. Its front face shows its surface atoms, with the middle one left out for the atom that comes next. */
function fin(material: Material, atomMaterial: Material, sizeNm: number, atomNm: number): Shape {
  const body = new Group().add(solid(new BoxGeometry(1, 1, 1), material));
  const pitch = SURFACE_PITCH_NM / sizeNm;
  const r = atomNm / 2 / sizeNm;
  const side = Math.floor((1 - 2 * r) / pitch) + 1;
  const mid = (side - 1) / 2;
  const cells = Array.from({ length: side * side }, (_, n) => [n % side, Math.floor(n / side)] as const).filter(([i, j]) => i !== mid || j !== mid);
  const atoms = new InstancedMesh(new SphereGeometry(r, 12, 8), atomMaterial, cells.length);
  const at = new Matrix4();
  cells.forEach(([i, j], n) => atoms.setMatrixAt(n, at.makeTranslation((i - mid) * pitch, (j - mid) * pitch, 0.5)));
  atoms.computeBoundingBox();
  atoms.computeBoundingSphere();
  body.add(atoms);
  return { body, sits: "on" };
}

function atom(material: Material): Shape {
  return { body: new Group().add(solid(new SphereGeometry(0.5, 32, 24), material)), sits: "in" };
}

/** How far in front of its own center a shape's surface is, straight out of the middle of its front. */
function frontOf(body: Group): number {
  body.updateWorldMatrix(true, true);
  const hit = new Raycaster(new Vector3(0, 0, 10), new Vector3(0, 0, -1)).intersectObject(body, true)[0];
  return hit ? hit.point.z : 0;
}

/**
 * A hair with a red blood cell on it, a bacterium on the cell, and so on down to one silicon atom, each in its real shape and size.
 * They sit together only so their sizes can be compared. The scene zooms by scaling them up, so that the view's width always fills the frame,
 * and moves them back so that the thing the view is sized for sits at the frame's depth.
 */
export function buildScale(palette: Palette): ScaleModel {
  const root = new Group();
  const frame = new Mesh(new PlaneGeometry(FRAME.w, FRAME.h));
  frame.visible = false;
  frame.name = "frame";
  root.add(frame);

  const parts = THINGS.map((thing) => {
    const color = new Color(thing.color);
    const material = new MeshStandardMaterial({ color, roughness: 0.4, transparent: true });
    const materials = [material];
    const shape = (() => {
      switch (thing.id) {
        case "hair":
          return hair(material);
        case "cell":
          return cell(material);
        case "bacterium":
          return bacterium(material);
        case "virus":
          return virus(material);
        case "fin": {
          const atoms = new MeshStandardMaterial({ color: color.clone().lerp(palette.text, 0.35), roughness: 0.5, transparent: true });
          materials.push(atoms);
          return fin(material, atoms, thing.sizeNm, THINGS.find((t) => t.id === "atom")!.sizeNm);
        }
        case "atom":
          return atom(material);
      }
    })();
    const box = new Box3().setFromObject(shape.body, true);
    const group = new Group().add(shape.body);
    group.name = thing.id;
    return {
      ...thing,
      group,
      materials,
      sits: shape.sits,
      front: frontOf(shape.body),
      back: -box.min.z,
      label: anchor(group, 0, box.max.y + 0.02, 0, "above"),
    };
  });

  /** Where each thing's center sits along z, in nm: each one rests on the middle of the front of the one before. */
  const centers: number[] = [];
  parts.forEach((p, i) => {
    const below = parts[i - 1];
    centers.push(below ? centers[i - 1]! + below.front * below.sizeNm + (p.sits === "on" ? p.back * p.sizeNm : 0) : 0);
  });
  const homes = parts.map((p) => p.sizeNm / HOME_SHARE);

  /** The depth the camera centers on, in nm. It slides from one thing's center to the next as the view narrows from one's home width to the next's. */
  const focusAt = (view: number) => {
    for (let i = 0; i < parts.length - 1; i++) {
      if (view >= homes[i]!) return centers[i]!;
      if (view >= homes[i + 1]!) {
        const u = Math.log(homes[i]! / view) / Math.log(homes[i]! / homes[i + 1]!);
        return centers[i]! + (centers[i + 1]! - centers[i]!) * u;
      }
    }
    return centers.at(-1)!;
  };

  const content = new Group();
  content.add(...parts.map((p) => p.group));
  root.add(content);

  /** Drawn last and over everything, like a ruler on a microscope eyepiece, so the thing in focus never hides it. */
  const ink = new MeshStandardMaterial({ color: palette.text, roughness: 0.6, transparent: true, depthTest: false });
  const bar = new Group();
  bar.name = "bar";
  bar.position.set(BAR.x, BAR.y, 0);
  const barBody = solid(new BoxGeometry(1, BAR.thick, BAR.thick), ink);
  const tick = new BoxGeometry(BAR.thick, BAR.tick, BAR.thick);
  const tickEnd = solid(tick, ink);
  bar.add(barBody, solid(tick, ink), tickEnd);
  for (const o of bar.children) o.renderOrder = 10;
  root.add(bar);
  const barLabel = anchor(bar, 0, BAR.tick / 2, 0, "above");

  const pose = (z: number) => {
    const view = viewNm(z);
    const k = FRAME.w / view;
    const focus = focusAt(view);
    parts.forEach((p, i) => {
      const share = p.sizeNm / view;
      const fade = clamp01((FADE.to - share) / (FADE.to - FADE.from));
      p.group.visible = share >= SHOWN_FROM && fade > 0;
      p.group.position.z = (centers[i]! - focus) * k;
      p.group.scale.setScalar(p.sizeNm * k);
      for (const m of p.materials) m.opacity = fade;
      p.label.at.visible = share >= LABEL_FROM && share < FADE.from;
    });
    const length = niceLength(view / 4) * k;
    barBody.scale.x = length;
    barBody.position.x = length / 2;
    tickEnd.position.x = length;
    barLabel.at.position.x = length / 2;
  };
  pose(0);

  const anchors = {
    ...(Object.fromEntries(parts.map((p) => [p.id, p.label])) as Record<ThingId, Anchor>),
    bar: barLabel,
  };

  return {
    root,
    anchors,
    update({ z }) {
      pose(z);
      return false;
    },
  };
}
