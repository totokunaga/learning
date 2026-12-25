import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Sphere,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { T, useT, type Bi } from "../../../i18n";
import { meshesByPart, partAt, partLook, type DriveModel } from "./model3d";
import type { PartInfo } from "./parts";

/** Where the camera starts, in degrees: around the model, and up from its flat side. */
export type View = { readonly azimuth: number; readonly elevation: number };

type Hover<Id> = { readonly id: Id; readonly x: number; readonly y: number };

type Rig = {
  readonly camera: PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly home: { readonly position: Vector3; readonly target: Vector3 };
};

const TAP_SLOP_PX = 5;

export function Viewer3D<Id extends string>({
  build,
  ids,
  table,
  selected,
  onSelect,
  label,
  view,
}: {
  build: () => DriveModel;
  ids: readonly Id[];
  table: Record<Id, PartInfo>;
  selected: Id | null;
  onSelect: (id: Id | null) => void;
  label: Bi;
  view: View;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const parts = useRef<Map<Id, Mesh[]>>(new Map());
  const rig = useRef<Rig | null>(null);
  const live = useRef({ reduce, onSelect, selected });
  live.current = { reduce, onSelect, selected };
  const [hover, setHover] = useState<Hover<Id> | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoomTip, setZoomTip] = useState(false);

  useEffect(() => {
    const box = wrap.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    /** A fresh canvas each run: once its context is lost on cleanup, a canvas can never get another one. */
    const el = renderer.domElement;
    host.current!.appendChild(el);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.add(new HemisphereLight(0xffffff, 0x445066, 0.6));
    const sun = new DirectionalLight(0xffffff, 1.4);
    sun.position.set(60, 120, 40);
    scene.add(sun);

    const model = build();
    scene.add(model.root);
    parts.current = meshesByPart(model.root, ids);

    const sphere = new Box3().setFromObject(model.root).getBoundingSphere(new Sphere());
    const camera = new PerspectiveCamera(35, 1, sphere.radius / 50, sphere.radius * 20);
    /** A bounding sphere leaves room around a flat model, so come in a little closer than it allows. */
    const fit = (0.8 * sphere.radius) / Math.sin((camera.fov * Math.PI) / 360);
    const az = (view.azimuth * Math.PI) / 180;
    const el2 = (view.elevation * Math.PI) / 180;
    camera.position
      .set(Math.sin(az) * Math.cos(el2), Math.sin(el2), Math.cos(az) * Math.cos(el2))
      .multiplyScalar(fit)
      .add(sphere.center);

    /** Plain scrolling moves the page. Pinching, or scrolling with Ctrl or ⌘ held, zooms. */
    let tipTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.stopImmediatePropagation();
      setZoomTip(true);
      clearTimeout(tipTimer);
      tipTimer = window.setTimeout(() => setZoomTip(false), 1400);
    };
    el.addEventListener("wheel", onWheel, { capture: true });

    const controls = new OrbitControls(camera, el);
    controls.target.copy(sphere.center);
    controls.enableDamping = true;
    controls.minDistance = fit * 0.2;
    controls.maxDistance = fit * 2.5;
    controls.update();
    rig.current = { camera, controls, home: { position: camera.position.clone(), target: controls.target.clone() } };

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const pick = (e: PointerEvent): Id | null => {
      const r = el.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      return partAt(raycaster.intersectObject(model.root, true)[0]?.object ?? null, ids);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.buttons) return setHover(null);
      const id = pick(e);
      const r = box.getBoundingClientRect();
      setHover(id && { id, x: e.clientX - r.left, y: e.clientY - r.top });
    };
    const onLeave = () => setHover(null);
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < TAP_SLOP_PX) {
        const id = pick(e);
        live.current.onSelect(id === live.current.selected ? null : id);
      }
      down = null;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);

    const resize = () => {
      const { width, height } = box.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const sizer = new ResizeObserver(resize);
    sizer.observe(box);
    resize();

    const frame = (ms: number) => {
      if (!live.current.reduce) model.tick(ms / 1000);
      controls.update();
      renderer.render(scene, camera);
    };
    const seen = new IntersectionObserver((entries) => renderer.setAnimationLoop(entries.at(-1)!.isIntersecting ? frame : null));
    seen.observe(box);
    frame(0);

    return () => {
      seen.disconnect();
      sizer.disconnect();
      clearTimeout(tipTimer);
      renderer.setAnimationLoop(null);
      el.removeEventListener("wheel", onWheel, { capture: true });
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      controls.dispose();
      model.root.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as MeshStandardMaterial).dispose();
        }
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
      rig.current = null;
    };
  }, [build, ids, view]);

  useEffect(() => {
    const accent = new Color(getComputedStyle(wrap.current!).getPropertyValue("--accent").trim() || "#5eead4");
    for (const [id, meshes] of parts.current) {
      const { glow, opacity } = partLook(id, selected, hover?.id ?? null);
      for (const m of meshes) {
        const mat = m.material as MeshStandardMaterial;
        mat.emissive.copy(accent);
        mat.emissiveIntensity = glow;
        const faded = opacity < 1;
        if (mat.transparent !== faded) mat.needsUpdate = true;
        mat.transparent = faded;
        mat.opacity = opacity;
        mat.depthWrite = !faded;
      }
    }
  }, [selected, hover?.id]);

  const zoom = (factor: number) => {
    const r = rig.current;
    if (!r) return;
    const offset = r.camera.position.clone().sub(r.controls.target);
    const length = Math.min(r.controls.maxDistance, Math.max(r.controls.minDistance, offset.length() * factor));
    r.camera.position.copy(r.controls.target).add(offset.setLength(length));
  };
  const reset = () => {
    const r = rig.current;
    if (!r) return;
    r.camera.position.copy(r.home.position);
    r.controls.target.copy(r.home.target);
  };

  if (failed)
    return (
      <p className="m3d-failed">
        <T en="This browser cannot show 3D. Pick a part from the list instead." ja="このブラウザでは3Dを表示できません。かわりに一覧から部品を選んでください。" fr="Ce navigateur ne peut pas afficher la 3D. Choisissez plutôt une pièce dans la liste." />
      </p>
    );

  const info = hover && table[hover.id];
  const place = (h: Hover<Id>, w: HTMLDivElement) => ({
    ...(h.x > w.clientWidth - 300 ? { right: w.clientWidth - h.x + 14 } : { left: h.x + 14 }),
    ...(h.y > w.clientHeight / 2 ? { bottom: w.clientHeight - h.y + 14 } : { top: h.y + 14 }),
  });
  return (
    <div ref={wrap} className="m3d" onPointerLeave={() => setHover(null)}>
      <div ref={host} className={hover ? "m3d-canvas pointing" : "m3d-canvas"} role="img" aria-label={t(label)} />
      <div className="m3d-zoom">
        <button type="button" className="m3d-btn" onClick={() => zoom(0.8)} aria-label={t({ en: "Zoom in", ja: "拡大", fr: "Zoom avant" })}>
          +
        </button>
        <button type="button" className="m3d-btn" onClick={() => zoom(1.25)} aria-label={t({ en: "Zoom out", ja: "縮小", fr: "Zoom arrière" })}>
          −
        </button>
        <button type="button" className="m3d-btn" onClick={reset} aria-label={t({ en: "Reset the view", ja: "向きを元にもどす", fr: "Réinitialiser la vue" })}>
          ⟲
        </button>
      </div>
      {zoomTip && (
        <div className="m3d-zoomtip">
          <T en="Pinch, or hold Ctrl or ⌘ and scroll, to zoom" ja="ズームするには、ピンチするか、Ctrl か ⌘ を押しながらスクロールします" fr="Pincez, ou maintenez Ctrl ou ⌘ et faites défiler, pour zoomer" />
        </div>
      )}
      {info && (
        <div
          className="m3d-tip"
          style={place(hover, wrap.current!)}
        >
          <div className="m3d-tip-name">{t(info.name)}</div>
          <div className="m3d-tip-row">
            <span className="m3d-tip-key">
              <T en="Made of" ja="材料" fr="Matériaux" />
            </span>
            {t(info.material)}
          </div>
          <div className="m3d-tip-row">
            <span className="m3d-tip-key">
              <T en="Job" ja="役目" fr="Rôle" />
            </span>
            {t(info.job)}
          </div>
        </div>
      )}
    </div>
  );
}
