import * as THREE from "three";
import type { SceneContext } from "../../../components/ThreeView";

/** Moves `current` toward `target` by the fraction `k` of the gap, or all the way when `k` is 1. */
export const approach = (current: number, target: number, k: number) => current + (target - current) * k;

/** The fraction of the gap to close this frame for a smooth ease that does not depend on the frame rate. */
export const easeK = (ctx: SceneContext, dt: number, rate = 14) => (ctx.reduced ? 1 : 1 - Math.exp(-dt * rate));

export const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, ...extra });

export type Server = {
  readonly group: THREE.Group;
  readonly body: THREE.MeshStandardMaterial;
  readonly leds: readonly THREE.MeshStandardMaterial[];
};

/** A server cabinet with a dark front panel and a column of status lights, standing on y = 0. */
export function server(ctx: SceneContext, w: number, h: number, d: number): Server {
  const { colors } = ctx;
  const group = new THREE.Group();
  const body = flat(colors.muted.clone().lerp(colors.panel2, 0.35));
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), body);
  box.position.y = h / 2;
  group.add(box);

  const front = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, h * 0.82, 0.04), flat(colors.panel));
  front.position.set(0, h / 2, d / 2 + 0.02);
  group.add(front);

  const slot = new THREE.BoxGeometry(w * 0.5, 0.05, 0.02);
  const slotMat = flat(colors.line);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(slot, slotMat);
    s.position.set(-w * 0.08, h * 0.3 + i * h * 0.12, d / 2 + 0.05);
    group.add(s);
  }

  const led = new THREE.BoxGeometry(0.11, 0.11, 0.03);
  const leds = [0, 1, 2].map((i) => {
    const m = flat(colors.off, { emissive: colors.off.clone(), emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(led, m);
    mesh.position.set(w * 0.27, h * 0.3 + i * h * 0.18, d / 2 + 0.055);
    group.add(mesh);
    return m;
  });
  return { group, body, leds };
}

/** Lights a status light in `color`, or turns it off with null. */
export function setLed(m: THREE.MeshStandardMaterial, color: THREE.Color | null, off: THREE.Color) {
  m.color.copy(color ?? off);
  m.emissive.copy(color ?? off);
  m.emissiveIntensity = color ? 0.9 : 0;
}

/** A glowing ball for a message on the wire, with a faint halo around it. */
export function packet(color: THREE.Color, r = 0.14): THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial> {
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(r, 24, 16),
    flat(color, { emissive: color.clone(), emissiveIntensity: 0.7 }),
  );
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.8, 24, 16),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  ball.add(halo);
  return ball;
}

/**
 * Keeps a box of half-width `halfW` and half-height `halfH` around `target` in view at the current aspect.
 * `ThreeView`'s `fit` keeps a sphere in view, which leaves a wide, short scene small on a wide screen.
 * Call it from `tick`, so it follows resizes and keeps the direction the student orbited to.
 */
export function fitBox(ctx: SceneContext, target: THREE.Vector3, halfW: number, halfH: number) {
  const cam = ctx.camera;
  const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const need = Math.max(halfH / tan, halfW / (tan * cam.aspect));
  const dir = cam.position.clone().sub(target);
  if (Math.abs(dir.length() - need) > 1e-3) cam.position.copy(target).add(dir.setLength(need));
}

/** Places a text sprite and adds it to `parent`. */
export function place(parent: THREE.Object3D, sprite: THREE.Sprite, x: number, y: number, z = 0): THREE.Sprite {
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}
