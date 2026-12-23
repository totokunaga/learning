import {
  BoxGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  type Intersection,
  type Object3D,
  type Raycaster,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel, type View } from "../../../components/sceneModel";
import {
  ALL_LEVELS,
  CONTACT_XS,
  LAYERS,
  LEFT,
  METALS,
  RIGHT,
  SHORT,
  SHORT_SHIFT,
  SILICON_TOP,
  TRANSISTORS,
  TRENCHES,
  VIAS,
  wireXs,
  type LayerId,
  type Metal,
} from "./chipStack";

export type ChipState = { readonly selected: LayerId; readonly insulated: boolean; readonly metal: Metal };
export type ChipLabel = LayerId | "a" | "b";
export type ChipModel = SceneModel<ChipState, ChipLabel, LayerId>;

export const CHIP_VIEW: View = { azimuth: 18, elevation: 14, orbit: { azimuth: 55, elevation: [0, 75] } };

/**
 * The cut from the 2D lesson, given depth. Wires run into the screen, vias and contacts are posts, and each
 * transistor's gate crosses its strip of doped silicon. Not to scale. Drawing units become scene units here.
 */
const S = 1 / 40;
const X = (px: number) => (px - 320) * S;
/** Up from the silicon's top surface. */
const Y = (px: number) => (SILICON_TOP - px) * S;
const DEPTH = 4;
/** Contacts and vias sit flush with the cut, and again this far behind it. */
const POSTS_BACK = 2.4;
const BASE_PX = 58;
/** Lifts a part that is sunk into another so their top faces do not flicker. */
const LIFT = 0.002;
const INSULATION_TOP_PX = 14;
const INSULATION_OPACITY = 0.28;
/** How far an unselected layer fades toward the background, like the 2D figure's 45% opacity. */
const DIMMED = 0.55;
const SI = new Color("#8b9dc3");
const TUNGSTEN = new Color("#9ca3af");
const GATE = new Color("#e2e8f0");

/** A box from drawing-unit corners, `depth` deep and centered on z. */
function block(x: number, y: number, w: number, h: number, depth: number, material: MeshStandardMaterial, z = 0): Mesh {
  const m = new Mesh(new BoxGeometry(w * S, h * S, depth), material);
  m.position.set(X(x + w / 2), Y(y + h / 2), z);
  return m;
}

export function buildChipLayers(palette: Palette): ChipModel {
  const root = new Group();
  const standard = (color: Color, roughness = 0.6, more: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(new MeshStandardMaterial({ color, roughness }), more);
  const metal = (color: Color) => standard(color, 0.35, { metalness: 0.45 });
  /** Each material keeps its own full color, so a layer can fade and come back. */
  const tints: { material: MeshStandardMaterial; full: Color; layer: LayerId }[] = [];
  const tinted = (layer: LayerId, material: MeshStandardMaterial) => {
    const t = { material, full: material.color.clone(), layer };
    tints.push(t);
    return t;
  };
  const tint = (layer: LayerId, material: MeshStandardMaterial) => tinted(layer, material).material;
  const front = DEPTH / 2;
  /** A post of square section `w`, flush with the cut and repeated deeper in. */
  const posts = (parent: Group, x: number, y: number, w: number, h: number, material: MeshStandardMaterial) => {
    for (const back of [0, POSTS_BACK]) parent.add(block(x, y, w, h, w * S, material, front - (w * S) / 2 - back));
  };

  const layers = Object.fromEntries(LAYERS.map((l) => [l.id, Object.assign(new Group(), { name: l.id })])) as Record<LayerId, Group>;

  const silicon = tint("transistors", standard(SI.clone(), 0.75));
  const doped = tint("transistors", standard(palette.electron.clone().lerp(SI, 0.35), 0.6));
  const oxide = tint("transistors", standard(palette.accent2.clone(), 0.4));
  const gate = tint("transistors", standard(GATE.clone(), 0.45, { metalness: 0.2 }));
  layers.transistors.add(block(LEFT, SILICON_TOP, RIGHT - LEFT, BASE_PX, DEPTH, silicon));
  /** Each transistor is a strip: doped source and drain with the gate between them, on its thin oxide. */
  for (const { source, drain } of TRANSISTORS) {
    const mid = (source + drain) / 2;
    for (const x of [source, drain]) {
      const well = block(x - 13, SILICON_TOP, 26, 14, DEPTH + LIFT, doped);
      well.position.y += LIFT;
      layers.transistors.add(well);
    }
    layers.transistors.add(block(mid - 9, SILICON_TOP - 3, 18, 3, DEPTH, oxide), block(mid - 8, SILICON_TOP - 16, 16, 13, DEPTH, gate));
  }

  const tungsten = tint("contacts", metal(TUNGSTEN.clone()));
  const contactTop = ALL_LEVELS[0]!.y + ALL_LEVELS[0]!.h;
  for (const x of CONTACT_XS) posts(layers.contacts, x - 4, contactTop, 8, SILICON_TOP - contactTop, tungsten);

  /** Wire metal starts as copper. `update` blends each layer's color toward aluminum and back. */
  const wireLayers = LAYERS.flatMap((l) => (l.kind === "wires" ? [l] : []));
  const metals = wireLayers.map((l) => tinted(l.id, metal(new Color(METALS.copper.color))));
  const shorting: { mesh: Mesh; toward: 1 | -1; x: number }[] = [];
  let wireA: Mesh | null = null;
  let wireB: Mesh | null = null;
  const edge = (color: Color) => new LineBasicMaterial({ color });
  const aEdge = edge(palette.accent);
  const bEdge = edge(palette.text);
  wireLayers.forEach((layer, i) => {
    const material = metals[i]!.material;
    for (const lv of layer.levels) {
      for (const v of VIAS.get(lv)!) posts(layers[layer.id], v.x, v.y, v.w, v.h, material);
      for (const x of wireXs(lv)) {
        const wire = block(x - lv.w / 2, lv.y, lv.w, lv.h, DEPTH, material);
        layers[layer.id].add(wire);
        if (lv !== ALL_LEVELS[0] || (x !== SHORT.a && x !== SHORT.b)) continue;
        const isA = x === SHORT.a;
        wire.name = isA ? "wire-a" : "wire-b";
        wire.add(new LineSegments(new EdgesGeometry(wire.geometry), isA ? aEdge : bEdge));
        shorting.push({ mesh: wire, toward: isA ? 1 : -1, x: wire.position.x });
        if (isA) wireA = wire;
        else wireB = wire;
      }
    }
  });

  const insulationMaterial = standard(palette.accent2.clone(), 0.5, { transparent: true, opacity: INSULATION_OPACITY, depthWrite: false });
  const fill = block(LEFT, INSULATION_TOP_PX, RIGHT - LEFT, SILICON_TOP - INSULATION_TOP_PX, DEPTH, insulationMaterial);
  fill.name = "insulation-fill";
  /** The fill wraps every other part, so a click lands on it only where it hits nothing else. */
  fill.raycast = (raycaster: Raycaster, hits: Intersection[]) => {
    const own: Intersection[] = [];
    Mesh.prototype.raycast.call(fill, raycaster, own);
    for (const h of own) hits.push({ ...h, distance: h.distance + 1e6 });
  };
  const trench = tint("insulation", standard(palette.accent2.clone(), 0.5));
  layers.insulation.add(fill);
  const trenches = new Group();
  for (const x of TRENCHES) {
    const t = block(x - 6, SILICON_TOP, 12, 24, DEPTH + LIFT, trench);
    t.position.y += LIFT;
    trenches.add(t);
  }
  layers.insulation.add(trenches);

  const seam = new Mesh(new BoxGeometry(0.03, ALL_LEVELS[0]!.h * S * 0.9, DEPTH + 0.02), standard(palette.warn, 0.4, { emissive: palette.warn.clone(), emissiveIntensity: 0.9 }));
  seam.name = "short";
  seam.position.set(X((SHORT.a + SHORT.b) / 2), Y(ALL_LEVELS[0]!.y + ALL_LEVELS[0]!.h / 2), 0);

  root.add(...Object.values(layers), seam);

  const right = X(RIGHT);
  const levelsOf = (id: LayerId) => wireLayers.find((l) => l.id === id)!.levels;
  const midY = (id: LayerId) => {
    const levels = levelsOf(id);
    return (Y(levels.at(-1)!.y) + Y(levels[0]!.y + levels[0]!.h)) / 2;
  };
  const anchors: Record<ChipLabel, Anchor> = {
    transistors: anchor(root, right, Y(SILICON_TOP + 8), front, "right"),
    contacts: anchor(root, right, Y((contactTop + SILICON_TOP) / 2), front, "right"),
    bottom: anchor(root, right, midY("bottom"), front, "right"),
    middle: anchor(root, right, midY("middle"), front, "right"),
    top: anchor(root, right, midY("top"), front, "right"),
    insulation: anchor(root, right, Y(INSULATION_TOP_PX + 6), front, "right"),
    /** On the outer sides, so the two labels stay apart when the wires touch. */
    a: anchor(wireA!, -ALL_LEVELS[0]!.w * S * 0.5, 0, front, "left"),
    b: anchor(wireB!, ALL_LEVELS[0]!.w * S * 0.5, 0, front, "right"),
  };

  let blend = 0;
  const aluminum = new Color(METALS.aluminum.color);
  const copper = new Color(METALS.copper.color);

  return {
    root,
    anchors,
    update({ selected, insulated, metal: m }, { dt, still }) {
      let moving = false;
      const ease = (value: number, target: number) => {
        const next = approach(value, target, dt, still, 9);
        if (next !== target) moving = true;
        return next;
      };
      blend = ease(blend, m === "aluminum" ? 1 : 0);
      for (const w of metals) w.full.lerpColors(copper, aluminum, blend);
      for (const { material, full, layer } of tints) material.color.copy(full).lerp(palette.panel2, layer === selected ? 0 : DIMMED);

      const haze = insulated ? INSULATION_OPACITY * (selected === "insulation" ? 1 : 1 - DIMMED) : 0;
      insulationMaterial.opacity = ease(insulationMaterial.opacity, haze);
      fill.visible = insulationMaterial.opacity > 0;
      trenches.visible = insulated;

      let shifting = false;
      for (const s of shorting) {
        const target = s.x + (insulated ? 0 : s.toward * SHORT_SHIFT * S);
        s.mesh.position.x = ease(s.mesh.position.x, target);
        shifting ||= s.mesh.position.x !== target;
      }
      bEdge.color.copy(insulated ? palette.text : palette.bad);
      /** The spark shows once the two wires touch. */
      seam.visible = !insulated && !shifting;
      return moving;
    },
    pick(hit) {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (LAYERS.some((l) => l.id === o!.name)) return o.name as LayerId;
      return null;
    },
  };
}
