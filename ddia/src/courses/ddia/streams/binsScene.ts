import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { frameBox } from "./frame";
import { EVENTS, MINUTES, OFFLINE, clockLabel, type Window } from "./windows";

/** `narrow` shortens the minute labels to ":07" so they can be larger on a phone. */
export type BinsView = { readonly windows: readonly Window[]; readonly narrow: boolean };

const GAP = 1.05;
const BRICK = 0.26;
const STRIP_Z = 0.62;
const NAME_Z = 1.25;
const DROP_Z = 2.05;
const EASE = 6;
/** Half the width and height of the scene as the camera sees it, kept in frame at every aspect ratio. */
const HALF_W = 6.4;
const HALF_H = 3.1;

const binX = (minute: number) => (minute - (MINUTES - 1) / 2) * GAP;
/** x of a moment on the timeline, in seconds after 10:00. */
const timeX = (s: number) => binX(0) - GAP / 2 + (s / 60) * GAP;

export function buildBins(ctx: SceneContext): SceneHandle<BinsView> {
  const { colors, scene } = ctx;
  const mat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });

  const tray = new THREE.BoxGeometry(GAP * 0.86, 0.06, 0.9);
  const trayMat = mat(colors.panel);
  const dropMat = mat(colors.bad.clone().lerp(colors.panel, 0.7));
  for (let m = 0; m < MINUTES; m++) {
    const t = new THREE.Mesh(tray, trayMat);
    t.position.set(binX(m), -0.03, 0);
    scene.add(t);
    const d = new THREE.Mesh(tray, dropMat);
    d.position.set(binX(m), -0.03, DROP_Z);
    scene.add(d);
  }
  const dropLabel = ctx.label(ctx.t({ en: "Dropped: arrived too late", ja: "捨てられた：遅すぎた" }), { size: 0.3, color: colors.bad });
  dropLabel.position.set(0, -0.15, DROP_Z + 0.95);
  scene.add(dropLabel);

  // The phone's offline span, as a strip on the floor just in front of the bins.
  const span = timeX(OFFLINE.to) - timeX(OFFLINE.from);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(span, 0.05, 0.16), new THREE.MeshBasicMaterial({ color: colors.accent2 }));
  strip.position.set(timeX(OFFLINE.from) + span / 2, 0.02, STRIP_Z);
  scene.add(strip);

  const brick = new THREE.BoxGeometry(GAP * 0.62, BRICK * 0.84, 0.6);
  const srcMat = { web: mat(colors.accent), phone: mat(colors.accent2) };
  const lateMat = mat(colors.bad);
  const bricks = EVENTS.map((e) => {
    const m = new THREE.Mesh(brick, srcMat[e.source]);
    scene.add(m);
    return { mesh: m, target: new THREE.Vector3() };
  });

  const counts: (THREE.Sprite | null)[] = Array.from({ length: MINUTES }, () => null);
  const shown: number[] = Array.from({ length: MINUTES }, () => -1);
  const countTarget: number[] = Array.from({ length: MINUTES }, () => 0);
  let snap = true;
  let short: boolean | null = null;
  let names: THREE.Sprite[] = [];
  const drop = (sprite: THREE.Sprite) => {
    scene.remove(sprite);
    sprite.material.map?.dispose();
    sprite.material.dispose();
  };

  return {
    update({ windows, narrow }) {
      if (narrow !== short) {
        short = narrow;
        for (const old of [...names, ...counts]) if (old) drop(old);
        names = Array.from({ length: MINUTES }, (_, m) => {
          const name = ctx.label(narrow ? `:${String(m).padStart(2, "0")}` : clockLabel(m), { size: narrow ? 0.44 : 0.3, color: colors.muted });
          name.position.set(binX(m), 0, NAME_Z);
          scene.add(name);
          return name;
        });
        counts.fill(null);
        shown.fill(-1);
      }
      windows.forEach((w) => {
        w.counted.forEach((e, k) => {
          const b = bricks[e.id]!;
          b.target.set(binX(w.minute), BRICK / 2 + k * BRICK, 0);
          b.mesh.material = srcMat[e.source];
        });
        w.dropped.forEach((e, k) => {
          const b = bricks[e.id]!;
          b.target.set(binX(w.minute), BRICK / 2 + k * BRICK, DROP_Z);
          b.mesh.material = lateMat;
        });
        const n = w.counted.length;
        if (shown[w.minute] !== n) {
          const old = counts[w.minute];
          if (old) drop(old);
          const label = ctx.label(String(n), { size: narrow ? 0.55 : 0.4, bold: true });
          label.position.set(binX(w.minute), n * BRICK + 0.35, 0);
          scene.add(label);
          counts[w.minute] = label;
          shown[w.minute] = n;
        }
        countTarget[w.minute] = n * BRICK + 0.35;
      });
      if (snap || ctx.reduced) {
        for (const b of bricks) b.mesh.position.copy(b.target);
        counts.forEach((c, m) => c && (c.position.y = countTarget[m]!));
      }
      snap = false;
    },
    tick(dt) {
      frameBox(ctx.camera, ctx.controls.target, HALF_W, HALF_H);
      const a = ctx.reduced ? 1 : 1 - Math.exp(-dt * EASE);
      for (const b of bricks) {
        const far = b.mesh.position.distanceTo(b.target);
        b.mesh.position.lerp(b.target, a);
        // A small hop while a brick travels between bins.
        if (far > 0.3 && !ctx.reduced) b.mesh.position.y += Math.min(far, 3) * a * 0.5;
      }
      counts.forEach((c, m) => c && (c.position.y += (countTarget[m]! - c.position.y) * a));
    },
  };
}
