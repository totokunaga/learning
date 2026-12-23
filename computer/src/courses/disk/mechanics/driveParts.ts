import { BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, RingGeometry, Shape, type BufferGeometry, type Material } from "three";
import { ALUMINUM, CERAMIC, COPPER, GOLD, MIRROR, NICKEL, STEEL } from "../materials/hdd3d";
import type { Look } from "../materials/model3d";

/**
 * Parts of a hard drive for this lesson's 3D stages, in the looks of the drive in the materials lesson.
 * They use the units of `disk.ts` seen from above: x to the right, z toward the student, y up from the platter's top,
 * and angles in degrees clockwise from +x, as `disk.ts` measures them. `k` scales every part from a 196-unit platter.
 */
const DEG = Math.PI / 180;

/** The rotation about the y axis that turns +x to `deg` degrees clockwise, seen from above. */
export const yaw = (deg: number) => -deg * DEG;

export const metal = (look: Look) => new MeshStandardMaterial({ color: look.color, metalness: look.metalness ?? 0, roughness: look.roughness ?? 0.6 });

export function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** A flat ring piece lying on y = 0, between radii `r0` and `r1`, from angle `a0` to `a1`. */
export function wedge(r0: number, r1: number, a0: number, a1: number): BufferGeometry {
  const segments = Math.max(2, Math.ceil((a1 - a0) / 3));
  return new RingGeometry(r0, r1, segments, 1, -a1 * DEG, (a1 - a0) * DEG).rotateX(-Math.PI / 2);
}

const polygon = (points: readonly (readonly [number, number])[]) => {
  const s = new Shape();
  points.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  return s.closePath();
};

/** A flat shape drawn in the xz plane, `thick` tall, with its base at `y`. */
function slab(shape: Shape, thick: number, y: number, material: Material): Mesh {
  const geometry = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 24 }).rotateX(Math.PI / 2);
  return mesh(geometry, material, 0, y + thick, 0);
}

/** The platter, with the hub and clamp that hold it, which all turn together about the y axis. */
export function buildSpinner(r: number, hubR: number, k: number): Group {
  const g = new Group();
  const thick = 5.2 * k;
  const platter = mesh(new CylinderGeometry(r, r, thick, 128), metal(MIRROR), 0, -thick / 2, 0);
  platter.name = "platter";
  const hubTop = 10 * k;
  const steel = metal(STEEL);
  const clampTop = hubTop + 2.4 * k;
  g.add(
    platter,
    mesh(new CylinderGeometry(hubR, hubR, hubTop, 64), steel, 0, hubTop / 2, 0),
    mesh(new CylinderGeometry(hubR * 1.07, hubR * 1.07, clampTop - hubTop, 64), steel, 0, (hubTop + clampTop) / 2, 0),
  );
  const screw = new CylinderGeometry(0.12 * hubR, 0.12 * hubR, 1.6 * k, 16);
  const nickel = metal(NICKEL);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    g.add(mesh(screw, nickel, 0.7 * hubR * Math.cos(a), clampTop + 0.4 * k, 0.7 * hubR * Math.sin(a)));
  }
  return g;
}

export type Actuator = {
  /** Turns about the pivot, at its origin. The arm points along local +x. */
  readonly group: Group;
  readonly blade: Mesh;
  readonly slider: Mesh;
  readonly coil: Mesh;
  /** Lights the strip at the slider's tip while the head is busy, and turns it back to gold after. */
  readonly setBusy: (busy: boolean) => void;
};

/** The arm with the head on its tip and the voice coil behind the pivot. */
export function buildActuator(length: number, k: number, busyColor: Color): Actuator {
  const g = new Group();
  const aluminum = metal(ALUMINUM);
  const bearing = mesh(new CylinderGeometry(22 * k, 22 * k, 24 * k, 48), aluminum, 0, 4 * k, 0);
  const cap = mesh(new CylinderGeometry(8 * k, 8 * k, 1, 24), metal(STEEL), 0, 16 * k + 0.5, 0);

  const bladeShape = polygon([
    [0, -20 * k],
    [length - 50 * k, -7 * k],
    [length - 50 * k, 7 * k],
    [0, 20 * k],
  ]);
  bladeShape.holes.push(new Path().absarc(0.35 * length, 0, 9 * k, 0, Math.PI * 2, false));
  const blade = slab(bladeShape, 4 * k, 5.6 * k, aluminum);
  blade.name = "arm";
  const spring = slab(
    polygon([
      [length - 56 * k, -5 * k],
      [length, -2 * k],
      [length, 2 * k],
      [length - 56 * k, 5 * k],
    ]),
    k,
    4.4 * k,
    metal(STEEL),
  );

  const slider = mesh(new BoxGeometry(16 * k, 3 * k, 12 * k), metal(CERAMIC), length, 2.9 * k, 0);
  slider.name = "head";
  const light = metal(GOLD);
  slider.add(mesh(new BoxGeometry(2 * k, 3.1 * k, 12.2 * k), light, 7.2 * k, 0, 0));

  const coilShape = polygon([
    [-30 * k, -20 * k],
    [-70 * k, -26 * k],
    [-70 * k, 26 * k],
    [-30 * k, 20 * k],
  ]);
  coilShape.holes.push(
    polygon([
      [-38 * k, -13 * k],
      [-38 * k, 13 * k],
      [-62 * k, 17 * k],
      [-62 * k, -17 * k],
    ]),
  );
  const coil = slab(coilShape, 4 * k, 6 * k, metal(COPPER));
  coil.name = "coil";

  g.add(bearing, cap, blade, spring, slider, coil);
  const gold = new Color(GOLD.color);
  const setBusy = (busy: boolean) => {
    light.color.copy(busy ? busyColor : gold);
    light.emissive.copy(busy ? busyColor : new Color(0x000000));
    light.emissiveIntensity = busy ? 0.6 : 0;
    light.metalness = busy ? 0 : (GOLD.metalness ?? 0);
  };
  return { group: g, blade, slider, coil, setBusy };
}
