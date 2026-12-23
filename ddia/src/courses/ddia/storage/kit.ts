import * as THREE from "three";
import type { SceneContext } from "../../../components/ThreeView";

/** Moves `v` toward `goal`, or snaps when the student asked for reduced motion. */
export function approach(v: THREE.Vector3, goal: THREE.Vector3, dt: number, reduced: boolean, rate = 7) {
  if (reduced) v.copy(goal);
  else v.lerp(goal, Math.min(1, dt * rate));
}

/** One flat label per distinct text, so dozens of tiles showing the same key share a texture. */
export function labelCache(ctx: SceneContext, size: number, background?: THREE.Color, color?: THREE.Color) {
  const cache = new Map<string, THREE.Sprite>();
  return (text: string) => {
    let s = cache.get(text);
    if (!s) cache.set(text, (s = ctx.label(text, { size, background, color, bold: true })));
    const copy = new THREE.Sprite(s.material);
    copy.scale.copy(s.scale);
    return copy;
  };
}

/** A box outline for a page or table, drawn as a thin translucent tray. */
export function tray(width: number, depth: number, color: THREE.Color): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.08, depth),
    new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.7, transparent: true, opacity: 0.85 }),
  );
  return m;
}

/**
 * Keeps a box of half-width `w` and half-height `h` around the orbit target in frame. ThreeView's `fit` keeps a
 * sphere in frame, which leaves a wide scene small on a wide screen. A box lets the camera come closer there.
 */
export function boxFit(ctx: SceneContext, margin = 1.12) {
  let w = 1;
  let h = 1;
  let first = true;
  return {
    set(halfWidth: number, halfHeight: number) {
      w = halfWidth;
      h = halfHeight;
    },
    tick(dt: number) {
      const cam = ctx.camera;
      const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const goal = Math.max(h / tv, w / (tv * cam.aspect)) * margin;
      const dir = cam.position.clone().sub(ctx.controls.target);
      const now = dir.length();
      const d = ctx.reduced || first ? goal : now + (goal - now) * Math.min(1, dt * 4);
      first = false;
      cam.position.copy(ctx.controls.target).add(dir.setLength(d));
    },
  };
}
