import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  Shape,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { ALUMINUM, CERAMIC, COPPER, STEEL } from "../materials/hdd3d";
import { metal, mesh } from "../mechanics/driveParts";
import type { Pole } from "./track";

export type TrackState = {
  readonly regions: readonly Pole[];
  /** Where the head's center is, in region widths from the start of the track. Boundary `i` sits at `i`. */
  readonly headX: number;
  readonly head: "write" | "read";
  /** Which way the write head's field points while it writes. */
  readonly field?: Pole;
  /** Flips at boundaries past this point are not marked yet. Every flip is marked when it is left out. */
  readonly flipsUpTo?: number;
};

/** The lead-in region and the 8 regions of one byte. */
export const REGIONS = 9;
type BitIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type TrackLabel = "head" | "start" | `bit${BitIndex}`;
export type TrackModel = SceneModel<TrackState, TrackLabel>;

/**
 * One track of magnetic film on a cut-away piece of platter, with the head flying over it. Not to scale.
 * x runs along the track in region widths, y is up from the platter's top surface, and the cut face looks toward +z.
 */
const FILM = { h: 0.9, depth: 1 } as const;
const FRONT = FILM.depth / 2;
/** Tracks behind the one being written, so the film reads as a surface. Their bits are made up. */
const NEIGHBORS: readonly (readonly Pole[])[] = [
  ["down", "down", "up", "up", "up", "down", "up", "down", "down"],
  ["up", "down", "down", "up", "down", "down", "down", "up", "up"],
];
const TRACK_PITCH = 1.12;
const PLATTER = { left: -0.75, right: REGIONS + 0.75, h: 0.8, back: -(NEIGHBORS.length * TRACK_PITCH + FRONT + 0.2) } as const;
const SLIDER = { w: 0.9, h: 0.55, depth: 1.1, lift: 0.4 } as const;
/** The steel spring that holds the slider, reaching back toward the arm. */
const SPRING = { w: 0.45, thick: 0.05, length: 1.7, tilt: 0.3 } as const;
const SLIDER_BOTTOM = FILM.h + SLIDER.lift;
const TIP = { h: 0.2, top: 0.1, bottom: 0.045 } as const;
/** The labels under the regions, on the platter's cut face. */
const BIT_ROW_Y = -0.32;
const FLIP_RATE = 9;
/** How far the lead-in's colors fade toward the background, so it reads as set apart from the byte. */
const LEAD_IN_FADE = 0.4;

/** The arrow on a region's cut face, pointing from its south pole to its north pole. Drawn upward, centered on its middle. */
const ARROW_SHAPE = new Shape().moveTo(0, 24).lineTo(-11, 9).lineTo(-4, 9).lineTo(-4, -24).lineTo(4, -24).lineTo(4, 9).lineTo(11, 9).closePath();
const ARROW_SCALE = 0.85 / 60;

const standard = (color: Color, roughness = 0.6, more: Partial<MeshStandardMaterial> = {}) =>
  Object.assign(new MeshStandardMaterial({ color, roughness }), more);

type Domain = { readonly group: Group; readonly arrow: Group; readonly top: MeshStandardMaterial; readonly bottom: MeshStandardMaterial; readonly lead: boolean; u: number };

export function buildTrack(palette: Palette): TrackModel {
  const root = new Group();
  const north = palette.bad;
  const south = palette.electron;
  const ink = palette.onAccent;
  const fadeTo = palette.panel2;

  const platter = mesh(
    new BoxGeometry(PLATTER.right - PLATTER.left, PLATTER.h, FRONT - PLATTER.back),
    metal(ALUMINUM),
    (PLATTER.left + PLATTER.right) / 2,
    -PLATTER.h / 2,
    (FRONT + PLATTER.back) / 2,
  );
  platter.name = "platter";
  root.add(platter);

  const edgeMaterial = new LineBasicMaterial({ color: ink, transparent: true, opacity: 0.45 });
  const regionBox = new BoxGeometry(1, FILM.h, FILM.depth);
  const regionEdges = new EdgesGeometry(regionBox);
  const half = new BoxGeometry(1, FILM.h / 2, FILM.depth);
  const arrowGeometry = new ExtrudeGeometry(ARROW_SHAPE, { depth: 2, bevelEnabled: false }).scale(ARROW_SCALE, ARROW_SCALE, ARROW_SCALE);
  const arrowMaterial = standard(ink, 0.5);

  const track = new Group();
  track.name = "track";
  const domains: Domain[] = Array.from({ length: REGIONS }, (_, i) => {
    const group = new Group();
    group.name = `region-${i}`;
    group.position.x = i + 0.5;
    const top = standard(north.clone());
    const bottom = standard(south.clone());
    const topHalf = mesh(half, top, 0, (3 * FILM.h) / 4, 0);
    topHalf.name = `region-${i}-top`;
    const edges = new LineSegments(regionEdges, edgeMaterial);
    edges.position.y = FILM.h / 2;
    group.add(topHalf, mesh(half, bottom, 0, FILM.h / 4, 0), edges);
    const arrow = new Group();
    arrow.name = `arrow-${i}`;
    arrow.position.set(0, FILM.h / 2, FRONT);
    arrow.add(new Mesh(arrowGeometry, arrowMaterial));
    group.add(arrow);
    track.add(group);
    return { group, arrow, top, bottom, lead: i === 0, u: 0 };
  });
  root.add(track);

  /** The tracks behind are dimmer, so the one under the head stands out. Each block shows the pole on its top face. */
  const dim = (c: Color) => standard(c.clone().lerp(fadeTo, 0.55), 0.7);
  const dimNorth = dim(north);
  const dimSouth = dim(south);
  const dimEdges = new LineBasicMaterial({ color: ink, transparent: true, opacity: 0.25 });
  NEIGHBORS.forEach((poles, row) => {
    const z = -(row + 1) * TRACK_PITCH;
    poles.forEach((pole, i) => {
      const block = mesh(regionBox, pole === "up" ? dimNorth : dimSouth, i + 0.5, FILM.h / 2, z);
      block.add(new LineSegments(regionEdges, dimEdges));
      root.add(block);
    });
  });

  const flipMaterial = standard(palette.warn, 0.4, { emissive: palette.warn.clone(), emissiveIntensity: 0.35 });
  const flipPlate = new BoxGeometry(0.07, FILM.h + 0.24, FILM.depth + 0.06);
  const flips = Array.from({ length: REGIONS - 1 }, (_, k) => {
    const f = mesh(flipPlate, flipMaterial, k + 1, FILM.h / 2, 0);
    f.name = `flip-${k + 1}`;
    root.add(f);
    return f;
  });

  /** Built over the middle of the track, so the camera fits the track evenly. `update` moves it. */
  const head = new Group();
  head.name = "head";
  head.position.x = REGIONS / 2;
  const sliderBox = new BoxGeometry(SLIDER.w, SLIDER.h, SLIDER.depth);
  const slider = mesh(sliderBox, metal(CERAMIC), 0, SLIDER_BOTTOM + SLIDER.h / 2, 0);
  const outlineMaterial = new LineBasicMaterial({ color: palette.warn });
  slider.add(new LineSegments(new EdgesGeometry(sliderBox), outlineMaterial));
  const spring = mesh(new BoxGeometry(SPRING.w, SPRING.thick, SPRING.length).translate(0, 0, -SPRING.length / 2), metal(STEEL), 0, SLIDER_BOTTOM + SLIDER.h, 0.1);
  spring.rotation.x = SPRING.tilt;
  head.add(slider, spring);

  const tipGeometry = new CylinderGeometry(TIP.top, TIP.bottom, TIP.h, 4).rotateY(Math.PI / 4);
  const tipY = SLIDER_BOTTOM - TIP.h / 2;

  /** The write head: copper turns of its coil on the slider's face, and the pole tip that the field leaves from. */
  const writer = new Group();
  const copper = metal(COPPER);
  const turn = new BoxGeometry(0.56, 0.045, 0.03);
  for (let k = 0; k < 4; k++) {
    const t = mesh(turn, copper, 0, SLIDER_BOTTOM + 0.12 + 0.105 * k, SLIDER.depth / 2 + 0.015);
    t.rotation.z = 0.12;
    writer.add(t);
  }
  writer.add(mesh(tipGeometry, standard(palette.warn, 0.45), 0, tipY, 0));
  const fieldMaterial = standard(palette.warn, 0.4, { emissive: palette.warn.clone(), emissiveIntensity: 0.4 });
  const field = mesh(new ConeGeometry(0.08, 0.13, 16), fieldMaterial, 0, (FILM.h + SLIDER_BOTTOM - TIP.h) / 2, 0);
  field.name = "field";
  writer.add(field);
  head.add(writer);

  /** The read head: a sensor on the slider's face whose resistance follows the field under it. */
  const reader = new Group();
  const sensorMaterial = standard(palette.accent, 0.45, { emissive: palette.accent.clone(), emissiveIntensity: 0.3 });
  reader.add(mesh(new BoxGeometry(0.18, 0.36, 0.03), sensorMaterial, 0, SLIDER_BOTTOM + SLIDER.h / 2, SLIDER.depth / 2 + 0.015));
  reader.add(mesh(tipGeometry, sensorMaterial, 0, tipY, 0));
  head.add(reader);
  root.add(head);

  const anchors = {
    head: anchor(head, 0, SLIDER_BOTTOM + SLIDER.h, 0, "above"),
    start: anchor(root, 0.5, BIT_ROW_Y, FRONT),
    ...Object.fromEntries(Array.from({ length: REGIONS - 1 }, (_, i) => [`bit${i}`, anchor(root, i + 1.5, BIT_ROW_Y, FRONT)])),
  } as Record<TrackLabel, Anchor>;

  const paint = (d: Domain) => {
    d.top.color.lerpColors(north, south, d.u);
    d.bottom.color.lerpColors(south, north, d.u);
    if (d.lead) for (const m of [d.top, d.bottom]) m.color.lerp(fadeTo, LEAD_IN_FADE);
    d.arrow.rotation.z = d.u * Math.PI;
  };

  return {
    root,
    anchors,
    update({ regions, headX, head: kind, field: pointing, flipsUpTo = Infinity }, { dt, still }) {
      let moving = false;
      domains.forEach((d, i) => {
        const pole = regions[i];
        d.group.visible = pole !== undefined;
        if (!pole) return;
        const target = pole === "up" ? 0 : 1;
        d.u = approach(d.u, target, dt, still, FLIP_RATE);
        if (d.u !== target) moving = true;
        paint(d);
      });
      flips.forEach((f, k) => {
        const i = k + 1;
        f.visible = regions[i] !== undefined && regions[i] !== regions[i - 1] && i <= flipsUpTo;
      });
      head.position.x = headX;
      writer.visible = kind === "write";
      reader.visible = kind === "read";
      outlineMaterial.color.copy(kind === "write" ? palette.warn : palette.accent);
      field.visible = pointing !== undefined;
      field.rotation.z = pointing === "down" ? Math.PI : 0;
      return moving;
    },
  };
}
