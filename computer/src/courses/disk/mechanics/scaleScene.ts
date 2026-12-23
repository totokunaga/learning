import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector2,
} from "three";
import { anchor, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { ALUMINUM, CERAMIC, GOLD } from "../materials/hdd3d";
import { FLYING_HEIGHT_NM, OBJECTS, SCALE_STEPS, scaleBarNm, viewNmFor, type ScaleId } from "./disk";
import { metal, mesh } from "./driveParts";

export type ScaleState = { readonly viewNm: number };
type ObjectId = Exclude<ScaleId, "gap">;
export type ScaleLabel = ObjectId | "head" | "platter" | "gap" | "bar";
export type ScaleModel = SceneModel<ScaleState, ScaleLabel>;

/**
 * Things resting on a platter in front of the head, all at their real sizes, seen from the front.
 * Zooming scales the world about the head's front corner, where the gap is, so the camera never moves.
 * The scene is built as a window 10 units wide, which the camera frames. At the widest zoom the world is already
 * `BLEED` times that size, so the platter and the head run off the edges of the view, and the objects in it measure
 * as they would in a view 10 units wide. Everything sits behind the plane z = 0, so nothing grows toward the camera.
 */
const VIEW0_NM = viewNmFor(SCALE_STEPS[0].nm);
const WIDTH = 10;
const BLEED = 4;
const PER_NM = WIDTH / VIEW0_NM / BLEED;
/** The head's front corner sits this far across the view from the left, which leaves room in front of it for the objects. */
const HEAD_AT = 0.78;
const LEFT = -HEAD_AT * WIDTH;
const RIGHT = (1 - HEAD_AT) * WIDTH;
const TOP = 3.6;
const BELOW = 1.3;
const DEPTH = 4;
/** An object's label shows once the object is at least this wide, in the units of the 10-unit view. */
const MIN_LABEL = 0.25;
/** The gap gets a bracket once it is this tall. */
const MIN_BRACKET = 0.15;

const LOOK: Record<ObjectId, number> = { hair: 0x8b5a2b, bloodCell: 0xdc2626, smoke: 0x9ca3af };
const INK = 0x0b1020;
/** How much of the aluminum color the platter keeps over the page's background color. */
const PLATTER_TINT = 0.6;

/** Where each object rests: three quarters of its own width in front of the head. */
const restsAt = (nm: number) => -0.75 * nm * PER_NM;

/**
 * Half the thickness of a red blood cell at `x` of the way from its center to its rim, from Evans and Fung (1972),
 * scaled from their 7.82 µm cell to the lesson's 7 µm.
 */
function cellHalfThicknessNm(x: number, diameterNm: number): number {
  const um = Math.sqrt(Math.max(0, 1 - x * x)) * (0.81 + 7.83 * x * x - 4.39 * x ** 4);
  return (um * 1000 * (diameterNm / 7820)) / 2;
}

function buildCell(diameterNm: number, material: MeshStandardMaterial) {
  const radius = (diameterNm / 2) * PER_NM;
  const steps = 32;
  const bottom = Array.from({ length: steps + 1 }, (_, i) => i / steps).map((x) => new Vector2(x * radius, -cellHalfThicknessNm(x, diameterNm) * PER_NM));
  const profile = [...bottom, ...bottom.slice(0, -1).reverse().map((p) => new Vector2(p.x, -p.y))];
  const half = Math.max(...profile.map((p) => p.y));
  /** The disc stands on its rim and faces the camera, so the dimple in its middle shows. */
  const geometry = new LatheGeometry(profile, 96).rotateX(Math.PI / 2);
  return mesh(geometry, material, restsAt(diameterNm), radius, -half);
}

export function buildScale(palette: Palette): ScaleModel {
  const root = new Group();
  const world = new Group();
  world.name = "world";

  /** The platter fills most of the view, so it takes on a little of the page's background, like the panels around it. */
  const platterMaterial = new MeshStandardMaterial({
    color: palette.panel2.clone().lerp(new Color(ALUMINUM.color), PLATTER_TINT),
    metalness: ALUMINUM.metalness ?? 0,
    roughness: ALUMINUM.roughness ?? 0.6,
  });
  const platter = mesh(new BoxGeometry(RIGHT - LEFT, BELOW, DEPTH), platterMaterial, (LEFT + RIGHT) / 2, -BELOW / 2, -DEPTH / 2);
  platter.name = "platter";
  const gapUnits = FLYING_HEIGHT_NM * PER_NM;
  const headBox = new BoxGeometry(RIGHT, TOP - gapUnits, DEPTH);
  const head = mesh(headBox, metal(CERAMIC), RIGHT / 2, (TOP + gapUnits) / 2, -DEPTH / 2);
  head.name = "head";
  head.add(new LineSegments(new EdgesGeometry(headBox), new LineBasicMaterial({ color: GOLD.color })));
  /** The head's shadow on the platter, so the space under it reads as a dark slot once it is wide enough to see. */
  const shade = mesh(
    new PlaneGeometry(RIGHT, DEPTH).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    RIGHT / 2,
    0,
    -DEPTH / 2,
  );
  world.add(platter, head, shade);

  const objectAnchors = {} as Record<ObjectId, Anchor>;
  const objects = OBJECTS.map(({ id, nm }) => {
    const material = new MeshStandardMaterial({ color: LOOK[id], roughness: id === "smoke" ? 0.9 : 0.6, flatShading: id === "smoke" });
    const r = (nm / 2) * PER_NM;
    const o =
      id === "hair"
        ? mesh(new CylinderGeometry(r, r, DEPTH, 160).rotateX(Math.PI / 2), material, restsAt(nm), r, -DEPTH / 2)
        : id === "bloodCell"
          ? buildCell(nm, material)
          : mesh(new IcosahedronGeometry(r, 2), material, restsAt(nm), r, -r);
    o.name = id;
    world.add(o);
    objectAnchors[id] = anchor(world, restsAt(nm), 2 * r, 0, "above");
    return { id, nm, anchor: objectAnchors[id] };
  });

  /** Marks that stay the same size on screen while the world grows: the gap's bracket and the scale bar. */
  const accent = new MeshStandardMaterial({ color: palette.accent, roughness: 0.5, emissive: palette.accent.clone(), emissiveIntensity: 0.4 });
  const bracket = new Group();
  bracket.name = "bracket";
  const upright = mesh(new BoxGeometry(0.04, 1, 0.04), accent, -0.25, 0.5, 0.02);
  const tick = new BoxGeometry(0.3, 0.04, 0.04);
  const lowTick = mesh(tick, accent, -0.25, 0, 0.02);
  const highTick = mesh(tick, accent, -0.25, 1, 0.02);
  bracket.add(upright, lowTick, highTick);

  const bar = mesh(new BoxGeometry(1, 0.07, 0.02), new MeshStandardMaterial({ color: new Color(INK), roughness: 0.6 }), 0, -0.3, 0.02);
  bar.name = "bar";
  const barEnd = RIGHT - 0.3;
  root.add(world, bracket, bar);

  const gapAnchor = anchor(root, 0.15, 0.4, 0, "right");
  const barAnchor = anchor(root, barEnd - 0.5, -0.36, 0, "below");
  const anchors: Record<ScaleLabel, Anchor> = {
    ...objectAnchors,
    head: anchor(root, 0.25, TOP - 0.4, 0, "right"),
    platter: anchor(root, LEFT + 0.2, -0.55, 0, "right"),
    gap: gapAnchor,
    bar: barAnchor,
  };

  return {
    root,
    anchors,
    update({ viewNm }) {
      const s = (BLEED * VIEW0_NM) / viewNm;
      world.scale.setScalar(s);
      for (const o of objects) o.anchor.at.visible = o.nm * PER_NM * s >= MIN_LABEL;

      const gap = gapUnits * s;
      bracket.visible = gap >= MIN_BRACKET;
      upright.scale.y = gap;
      upright.position.y = gap / 2;
      highTick.position.y = gap;
      gapAnchor.at.position.y = gap + 0.4;

      const length = scaleBarNm(viewNm) * PER_NM * s;
      bar.scale.x = length;
      bar.position.x = barEnd - length / 2;
      barAnchor.at.position.x = barEnd - length / 2;
      return false;
    },
  };
}
