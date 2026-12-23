import { Box3, Color, InstancedMesh, Material, Mesh, Object3D, SRGBColorSpace, Texture, Vector3, type Camera, type Intersection, type Raycaster } from "three";

/** The theme colors a scene may use, by the CSS custom property that holds each one. */
export const PALETTE_VARS = {
  accent: "--accent",
  accent2: "--accent-2",
  electron: "--electron",
  warn: "--warn",
  bad: "--bad",
  good: "--good",
  off: "--off",
  oxide: "--oxide",
  panel: "--panel",
  panel2: "--panel-2",
  line: "--line",
  text: "--text",
  muted: "--muted",
  onAccent: "--on-accent",
} as const;

export type PaletteKey = keyof typeof PALETTE_VARS;

/** One theme's colors, opaque. A scene gets fresh `Color`s on every build, so it may keep or change them. */
export type Palette = Readonly<Record<PaletteKey, Color>>;

/** `rgb` turns a custom property's name into its sRGB channels, each from 0 to 255. */
export function paletteFrom(rgb: (cssVar: string) => readonly [number, number, number]): Palette {
  const entries = Object.entries(PALETTE_VARS).map(([key, cssVar]) => {
    const [r, g, b] = rgb(cssVar);
    return [key, new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace)];
  });
  return Object.fromEntries(entries) as Record<PaletteKey, Color>;
}

/**
 * Reads the palette as `el` sees it, so a `data-theme` on any ancestor counts. A 2D canvas resolves any CSS color syntax.
 * A translucent token such as `--oxide` is laid over `--panel` first, so it matches what the 2D lessons show.
 */
export function readPalette(el: Element): Palette {
  const style = getComputedStyle(el);
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const paint = (cssVar: string) => {
    g.fillStyle = "#808080";
    g.fillStyle = style.getPropertyValue(cssVar).trim() || "#808080";
    g.fillRect(0, 0, 1, 1);
  };
  return paletteFrom((cssVar) => {
    paint(PALETTE_VARS.panel);
    paint(cssVar);
    const [r = 128, gr = 128, b = 128] = g.getImageData(0, 0, 1, 1).data;
    return [r, gr, b];
  });
}

export type Clock = {
  /** Seconds of animation so far. It stops while the scene is idle or offscreen. */
  readonly t: number;
  /** Seconds since the last frame, at most 0.1. It is 0 on the first frame after a build, so eased values snap into place. */
  readonly dt: number;
  /** The student asked for reduced motion. Show the end state, with nothing moving on its own. */
  readonly still: boolean;
};

/** Where a label sits next to its point. `center` puts the label's middle on the point. */
export type Side = "center" | "above" | "below" | "left" | "right";

export type Anchor = { readonly at: Object3D; readonly side: Side };

/**
 * A scene built once per theme. `S` is the stage state it draws, `A` names the points labels attach to,
 * and `P` names the things a click can land on.
 */
export type SceneModel<S, A extends string = never, P extends string = never> = {
  readonly root: Object3D;
  /** A label shows only while its anchor and every parent of it are visible. */
  readonly anchors: Readonly<Record<A, Anchor>>;
  /** Poses the scene for `state`. Returns true while anything still moves, to get another frame. */
  update(state: S, clock: Clock): boolean;
  /** The thing the nearest visible hit belongs to, or null. */
  pick?(hit: Intersection): P | null;
};

/** The starting camera, in degrees. Azimuth turns around the vertical axis from +z toward +x. Elevation tilts up from level. */
export type View = {
  readonly azimuth: number;
  readonly elevation: number;
  /** How much of the canvas the model's box fills, from 0 to 1. Default 0.92. */
  readonly fit?: number;
  /** How far the student may turn the model: degrees either side of the starting azimuth, and a range of elevations. `false` locks it. Default ±45° and 0° to 80°. */
  readonly orbit?: false | { readonly azimuth: number; readonly elevation: readonly [number, number] };
  /** Pinch, or Ctrl or ⌘ and scroll, to zoom. Default true. */
  readonly zoom?: boolean;
};

const DEG = Math.PI / 180;

/** A unit vector from the target toward the camera. */
export function viewDirection(azimuth: number, elevation: number): Vector3 {
  const az = azimuth * DEG;
  const el = elevation * DEG;
  return new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
}

const MAX_FIT_POINTS = 20000;

/** Points on the surface of everything under `root`, hidden parts too, so the camera fits the same whatever the state. */
export function fitPoints(root: Object3D): Vector3[] {
  root.updateWorldMatrix(true, true);
  const points: Vector3[] = [];
  let total = 0;
  root.traverse((o) => {
    const position = (o as Partial<Mesh>).geometry?.getAttribute("position");
    if (position) total += o instanceof InstancedMesh ? 8 : position.count;
  });
  const stride = Math.max(1, Math.ceil(total / MAX_FIT_POINTS));
  root.traverse((o) => {
    const geometry = (o as Partial<Mesh>).geometry;
    const position = geometry?.getAttribute("position");
    if (!position) return;
    if (o instanceof InstancedMesh) {
      const box = new Box3().setFromObject(o);
      for (let i = 0; i < 8; i++) points.push(new Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
      return;
    }
    for (let i = 0; i < position.count; i += stride) points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld));
  });
  return points;
}

/**
 * Where a camera looking along `-dir` should aim, and how far back it should stand, so that every point
 * lands inside `fit` of the canvas, centered.
 */
export function fitView(points: readonly Vector3[], dir: Vector3, fovDeg: number, aspect: number, fit: number): { target: Vector3; distance: number } {
  const back = dir.clone().normalize();
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const lo = new Vector3(Infinity, Infinity, 0);
  const hi = new Vector3(-Infinity, -Infinity, 0);
  for (const p of points) {
    const x = p.dot(right);
    const y = p.dot(up);
    lo.set(Math.min(lo.x, x), Math.min(lo.y, y), 0);
    hi.set(Math.max(hi.x, x), Math.max(hi.y, y), 0);
  }
  const depth = points.reduce((sum, p) => sum + p.dot(back), 0) / Math.max(1, points.length);
  const target = right
    .clone()
    .multiplyScalar((lo.x + hi.x) / 2)
    .addScaledVector(up, (lo.y + hi.y) / 2)
    .addScaledVector(back, depth);
  const tanY = Math.tan((fovDeg * DEG) / 2) * fit;
  const tanX = tanY * aspect;
  let distance = 0;
  const d = new Vector3();
  for (const p of points) {
    d.subVectors(p, target);
    const toward = d.dot(back);
    distance = Math.max(distance, toward + Math.abs(d.dot(right)) / tanX, toward + Math.abs(d.dot(up)) / tanY);
  }
  return { target, distance };
}

/** Whether `o` would be drawn: it and every parent are visible. */
export function isShown(o: Object3D): boolean {
  for (let p: Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

/** The nearest visible surface along the ray. Lines and points never count, so outlines do not take clicks from the solids they trace. */
export function nearestHit(root: Object3D, raycaster: Raycaster): Intersection | null {
  return raycaster.intersectObject(root, true).find((h) => h.object instanceof Mesh && isShown(h.object)) ?? null;
}

/** Where `o` lands on a `w` × `h` canvas, in CSS px from the top left. Null when it is behind the camera or off the canvas. */
export function project(o: Object3D, camera: Camera, w: number, h: number): { x: number; y: number } | null {
  const p = o.getWorldPosition(new Vector3());
  if (p.clone().applyMatrix4(camera.matrixWorldInverse).z >= 0) return null;
  p.project(camera);
  if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1) return null;
  return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
}

const GAP_PX = 6;
const EDGE_PX = 4;

/** The top left corner of a `size` label on `side` of `point`, kept inside the canvas. */
export function labelCorner(
  point: { x: number; y: number },
  size: { w: number; h: number },
  side: Side,
  canvas: { w: number; h: number },
): { x: number; y: number } {
  const [dx, dy] = {
    center: [-size.w / 2, -size.h / 2],
    above: [-size.w / 2, -size.h - GAP_PX],
    below: [-size.w / 2, GAP_PX],
    left: [-size.w - GAP_PX, -size.h / 2],
    right: [GAP_PX, -size.h / 2],
  }[side];
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
  return {
    x: clamp(point.x + dx!, EDGE_PX, canvas.w - size.w - EDGE_PX),
    y: clamp(point.y + dy!, EDGE_PX, canvas.h - size.h - EDGE_PX),
  };
}

/** An empty point at (x, y, z) in `parent`, for a label to attach to. It moves and hides with `parent`. */
export function anchor(parent: Object3D, x: number, y: number, z: number, side: Side = "center"): Anchor {
  const at = new Object3D();
  at.position.set(x, y, z);
  parent.add(at);
  return { at, side };
}

/** Moves `value` toward `target`, `rate` times the gap per second, and lands on it when close. Jumps straight there when `still` or `dt` is 0. */
export function approach(value: number, target: number, dt: number, still: boolean, rate = 8): number {
  if (still || dt === 0) return target;
  const next = target + (value - target) * Math.exp(-rate * dt);
  return Math.abs(next - target) < 1e-3 ? target : next;
}

/** Frees every geometry, material and texture under `root`. Shared ones are freed once. */
export function disposeTree(root: Object3D) {
  const done = new Set<{ dispose(): void }>();
  const free = (d: { dispose(): void }) => {
    if (done.has(d)) return;
    done.add(d);
    d.dispose();
  };
  root.traverse((o) => {
    const { geometry, material } = o as Partial<Pick<Mesh, "geometry" | "material">>;
    if (geometry) free(geometry);
    for (const m of ([] as Material[]).concat(material ?? [])) {
      for (const v of Object.values(m)) if (v instanceof Texture) free(v);
      free(m);
    }
    if (o instanceof InstancedMesh) o.dispose();
  });
}
