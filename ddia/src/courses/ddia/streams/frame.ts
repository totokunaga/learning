import * as THREE from "three";

/**
 * Keeps a wide, shallow scene filling the view. `ThreeView`'s `fit` keeps a sphere in view, which leaves a wide
 * scene small on a wide screen. This moves the camera along its current direction so a box of half-width `halfW`
 * and half-height `halfH` around the orbit target just fits at the current aspect ratio. Call it from `tick`.
 */
export function frameBox(camera: THREE.PerspectiveCamera, target: THREE.Vector3, halfW: number, halfH: number) {
  const v = THREE.MathUtils.degToRad(camera.fov / 2);
  const h = Math.atan(Math.tan(v) * camera.aspect);
  const need = Math.max(halfW / Math.tan(h), halfH / Math.tan(v));
  const dir = camera.position.clone().sub(target);
  if (Math.abs(dir.length() - need) > 1e-3) camera.position.copy(target).add(dir.setLength(need));
}

