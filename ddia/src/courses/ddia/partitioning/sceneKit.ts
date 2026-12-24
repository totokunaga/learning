import * as THREE from "three";
import type { SceneContext } from "../../../components/ThreeView";

/** Smooth start and stop for a 0 to 1 progress value. */
export const ease = (t: number) => t * t * (3 - 2 * t);

/** A point on a hop from `from` to `to` that rises `lift` units at its middle. */
export function hop(from: THREE.Vector3, to: THREE.Vector3, t: number, lift: number, out: THREE.Vector3) {
  out.lerpVectors(from, to, ease(t));
  out.y += Math.sin(Math.PI * t) * lift;
  return out;
}

/** Draws a label over the meshes in front of it, so a tall stack never hides a node's name. */
export function onTop(sprite: THREE.Sprite) {
  sprite.material.depthTest = false;
  sprite.renderOrder = 10;
  return sprite;
}

/** A label sprite that a scene can swap for new text, freeing the old texture. */
export function swappableLabel(ctx: SceneContext, parent: THREE.Object3D, options: Parameters<SceneContext["label"]>[1]) {
  let sprite: THREE.Sprite | null = null;
  let text = "";
  return {
    set(next: string, at: THREE.Vector3) {
      if (next !== text) {
        if (sprite) {
          parent.remove(sprite);
          sprite.material.map?.dispose();
          sprite.material.dispose();
        }
        sprite = onTop(ctx.label(next, options));
        parent.add(sprite);
        text = next;
      }
      sprite?.position.copy(at);
      return sprite!;
    },
  };
}
