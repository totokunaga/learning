import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { DirectionalLight, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { T, useT, type Bi } from "../i18n";
import {
  disposeTree,
  fitPoints,
  fitView,
  isShown,
  labelCorner,
  nearestHit,
  project,
  readPalette,
  viewDirection,
  type Palette,
  type SceneModel,
  type View,
} from "./sceneModel";
import "./Scene3D.css";

type Props<S, A extends string, P extends string> = {
  /** Called once per theme. Pass a module-level function: a new function builds the scene again. */
  build: (palette: Palette) => SceneModel<S, A, P>;
  state: S;
  /** Read when the scene first appears and on reset. */
  view: View;
  /** Read aloud for the canvas. */
  title: Bi;
  labels?: Partial<Record<A, ReactNode>>;
  /** A click or tap that did not turn the model, with what it landed on. */
  onPick?: (id: P | null) => void;
  /** Shown in place of the canvas when the browser has no WebGL. */
  fallback?: ReactNode;
  /** Width over height. The box keeps this shape between 280px and 560px tall. Default 16 / 9. */
  aspect?: number;
};

type Rig<S, A extends string, P extends string> = {
  setModel(model: SceneModel<S, A, P>): void;
  request(): void;
  reset(): void;
};

const FOV = 30;
const ORBIT = { azimuth: 45, elevation: [0, 80] } as const;
const ZOOM_RANGE = [0.5, 1.8] as const;
const TAP_SLOP_PX = 5;
const MAX_DT = 0.1;
const TIP_MS = 1400;
const DEG = Math.PI / 180;

const REDUCE = "(prefers-reduced-motion: reduce)";
const watchReduce = (changed: () => void) => {
  const query = matchMedia(REDUCE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/** Like motion's `useReducedMotion`, but it follows the setting when it changes while the page is open. */
export const useStill = () => useSyncExternalStore(watchReduce, () => matchMedia(REDUCE).matches);

/** Counts changes to `data-theme` on `<html>`, so the scene can rebuild with the new colors. */
function useThemeVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const watch = new MutationObserver(() => setVersion((v) => v + 1));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return version;
}

/**
 * A three.js scene with HTML labels, sized like a stage figure. It draws a frame only when the state, the camera,
 * the labels or the theme change, or while `update` says something still moves, and never while offscreen.
 */
export function Scene3D<S, A extends string = never, P extends string = never>({
  build,
  state,
  view,
  title,
  labels = {},
  onPick,
  fallback,
  aspect = 16 / 9,
}: Props<S, A, P>) {
  const t = useT();
  const still = useStill();
  const theme = useThemeVersion();
  const host = useRef<HTMLDivElement>(null);
  const labelEls = useRef(new Map<A, HTMLElement>());
  const rig = useRef<Rig<S, A, P> | null>(null);
  const live = useRef({ state, still, view, onPick });
  live.current = { state, still, view, onPick };
  const [failed, setFailed] = useState(false);
  const [zoomTip, setZoomTip] = useState(false);

  useEffect(() => {
    const box = host.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = "s3d-canvas";
    box.appendChild(canvas);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    /** Dim enough that a face toward the camera shows about its own color, so palette colors look as they do in CSS. */
    scene.environmentIntensity = 0.55;
    const sun = new DirectionalLight(0xffffff, 0.9);
    sun.position.set(3, 8, 6);
    scene.add(sun);

    const camera = new PerspectiveCamera(FOV, 1, 0.01, 1000);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.rotateSpeed = 0.7;
    controls.dampingFactor = 0.12;
    /** OrbitControls blocks touch scrolling. A vertical swipe scrolls the page; a sideways drag turns the model; a pinch zooms it. */
    canvas.style.touchAction = "pan-y";

    let model: SceneModel<S, A, P> | null = null;
    let points: Vector3[] | null = null;
    let w = 1;
    let h = 1;
    let home = 1;
    let frameId = 0;
    let visible = false;
    let last = 0;
    let t = 0;
    let fresh = true;

    const homeOf = () => {
      const v = live.current.view;
      return fitView(points!, viewDirection(v.azimuth, v.elevation), FOV, w / h, v.fit ?? 0.92);
    };
    const setLimits = () => {
      controls.minDistance = home * ZOOM_RANGE[0];
      controls.maxDistance = home * ZOOM_RANGE[1];
      camera.near = home / 100;
      camera.far = home * 10;
      camera.updateProjectionMatrix();
    };
    const reset = () => {
      if (!points) return;
      const v = live.current.view;
      const orbit = v.orbit === undefined ? ORBIT : v.orbit;
      controls.enableRotate = orbit !== false;
      controls.enableZoom = v.zoom !== false;
      if (orbit) {
        controls.minAzimuthAngle = (v.azimuth - orbit.azimuth) * DEG;
        controls.maxAzimuthAngle = (v.azimuth + orbit.azimuth) * DEG;
        controls.minPolarAngle = (90 - orbit.elevation[1]) * DEG;
        controls.maxPolarAngle = (90 - orbit.elevation[0]) * DEG;
      }
      // Flush the momentum of the last drag, or the next damped update carries the camera off the home view.
      const damping = controls.enableDamping;
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = damping;
      const fit = homeOf();
      home = fit.distance;
      setLimits();
      controls.target.copy(fit.target);
      camera.position.copy(viewDirection(v.azimuth, v.elevation).multiplyScalar(home).add(fit.target));
      controls.update();
      request();
    };

    const placeLabels = () => {
      if (!model) return;
      for (const [id, el] of labelEls.current) {
        const a = model.anchors[id];
        const p = a && isShown(a.at) ? project(a.at, camera, w, h) : null;
        if (!p) {
          el.style.visibility = "hidden";
          continue;
        }
        const { x, y } = labelCorner(p, { w: el.offsetWidth, h: el.offsetHeight }, a.side, { w, h });
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        el.style.visibility = "visible";
      }
    };

    const frame = (now: number) => {
      frameId = 0;
      const { state, still } = live.current;
      const dt = fresh ? 0 : last ? Math.min((now - last) / 1000, MAX_DT) : 1 / 60;
      fresh = false;
      t += dt;
      const moving = model ? model.update(state, { t, dt, still }) : false;
      controls.enableDamping = !still;
      const turning = controls.update();
      renderer.render(scene, camera);
      placeLabels();
      last = moving || turning ? now : 0;
      if (last) request();
    };
    function request() {
      if (!frameId && visible) frameId = requestAnimationFrame(frame);
    }

    const resize = () => {
      w = Math.max(1, box.clientWidth);
      h = Math.max(1, box.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (points) {
        const next = homeOf().distance;
        const offset = camera.position.clone().sub(controls.target);
        camera.position.copy(controls.target).add(offset.multiplyScalar(next / home));
        home = next;
        setLimits();
      }
      request();
    };
    const sizer = new ResizeObserver(resize);
    sizer.observe(box);
    resize();
    /** Entries can arrive in a batch. The last one is current. */
    const seen = new IntersectionObserver((entries) => {
      visible = entries.at(-1)!.isIntersecting;
      if (visible) request();
    });
    seen.observe(box);

    /** Plain scrolling moves the page. Pinching, or scrolling with Ctrl or ⌘ held, zooms. */
    let tipTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || !controls.enableZoom) return;
      e.stopImmediatePropagation();
      setZoomTip(true);
      clearTimeout(tipTimer);
      tipTimer = window.setTimeout(() => setZoomTip(false), TIP_MS);
    };
    canvas.addEventListener("wheel", onWheel, { capture: true });

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const pickAt = (e: PointerEvent): P | null => {
      if (!model?.pick) return null;
      const r = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = nearestHit(model.root, raycaster);
      return hit ? model.pick(hit) : null;
    };
    let down: { x: number; y: number } | null = null;
    const idleCursor = () => (controls.enableRotate ? "grab" : "");
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
      if (controls.enableRotate) canvas.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      const tap = down !== null && Math.hypot(e.clientX - down.x, e.clientY - down.y) < TAP_SLOP_PX;
      down = null;
      canvas.style.cursor = idleCursor();
      if (tap) live.current.onPick?.(pickAt(e));
    };
    const onCancel = () => (down = null);
    const onMove = (e: PointerEvent) => {
      if (!down && e.pointerType === "mouse" && live.current.onPick) canvas.style.cursor = pickAt(e) ? "pointer" : idleCursor();
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("pointermove", onMove);
    controls.addEventListener("change", request);

    rig.current = {
      setModel(next) {
        if (model) {
          scene.remove(model.root);
          disposeTree(model.root);
        }
        model = next;
        scene.add(next.root);
        fresh = true;
        if (!points) {
          points = fitPoints(next.root);
          reset();
          canvas.style.cursor = idleCursor();
        }
        request();
      },
      request,
      reset,
    };

    return () => {
      rig.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(tipTimer);
      seen.disconnect();
      sizer.disconnect();
      canvas.removeEventListener("wheel", onWheel, { capture: true });
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointermove", onMove);
      controls.dispose();
      if (model) disposeTree(model.root);
      scene.environment?.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      /** A page shows up to three scenes and browsers cap live contexts, so give this one back now instead of at garbage collection. */
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    rig.current?.setModel(build(readPalette(host.current!)));
  }, [build, theme]);

  useEffect(() => rig.current?.request());

  const turnable = view.orbit !== false || view.zoom !== false;
  return (
    <div className="s3d" style={{ "--s3d-aspect": aspect } as CSSProperties}>
      <div className="s3d-frame">
        <div ref={host} className="s3d-gl" role="img" aria-label={t(title)} />
        {failed ? (
          <div className="s3d-failed">
            {fallback ?? (
              <T
                en="This browser cannot show 3D graphics (WebGL). The controls below still work."
                ja="このブラウザでは3Dグラフィックス（WebGL）を表示できません。下の操作は使えます。"
                fr="Ce navigateur ne peut pas afficher de graphismes 3D (WebGL). Les commandes ci-dessous fonctionnent quand même."
              />
            )}
          </div>
        ) : (
          <>
            <div className="s3d-labels">
              {(Object.entries(labels) as [A, ReactNode][]).map(
                ([id, node]) =>
                  node != null && (
                    <span
                      key={id}
                      className="s3d-label"
                      data-anchor={id}
                      ref={(el) => {
                        if (el) labelEls.current.set(id, el);
                        else labelEls.current.delete(id);
                      }}
                    >
                      {node}
                    </span>
                  ),
              )}
            </div>
            {turnable && (
              <button type="button" className="s3d-reset" onClick={() => rig.current?.reset()} aria-label={t({ en: "Reset the view", ja: "向きを元にもどす", fr: "Réinitialiser la vue" })}>
                ⟲
              </button>
            )}
            {zoomTip && (
              <div className="s3d-tip">
                <T en="Pinch, or hold Ctrl or ⌘ and scroll, to zoom" ja="ズームするには、ピンチするか、Ctrl か ⌘ を押しながらスクロールします" fr="Pour zoomer, pincez l’écran, ou faites défiler en maintenant Ctrl ou ⌘" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
