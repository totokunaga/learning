import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useLang, useT, type Bi } from "../i18n";

/** Theme colors read from the CSS variables in `styles.css`, as three.js colors. */
export type Palette = Readonly<
  Record<"bg" | "panel" | "panel2" | "line" | "text" | "muted" | "accent" | "accent2" | "warn" | "bad" | "good" | "electron" | "off", THREE.Color>
>;

const VARS: Record<keyof Palette, string> = {
  bg: "--bg",
  panel: "--panel",
  panel2: "--panel-2",
  line: "--line",
  text: "--text",
  muted: "--muted",
  accent: "--accent",
  accent2: "--accent-2",
  warn: "--warn",
  bad: "--bad",
  good: "--good",
  electron: "--electron",
  off: "--off",
};

export type LabelOptions = {
  /** Height of one line of text, in world units. */
  size?: number;
  color?: THREE.Color;
  /** Fills a rounded box behind the text. */
  background?: THREE.Color;
  bold?: boolean;
};

/** What a scene's `build` gets. The view owns the renderer, camera, controls and their cleanup. */
export type SceneContext = {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly colors: Palette;
  /** The student asked the OS for reduced motion. Snap to end states instead of animating. */
  readonly reduced: boolean;
  readonly t: <V>(b: Bi<V>) => V;
  /** A flat text sprite that always faces the camera. Language-free callers pass `t(...)` output. */
  label(text: string, options?: LabelOptions): THREE.Sprite;
};

/** What a scene returns. `update` gets the latest React state, `tick` runs each frame while the view is on screen. */
export type SceneHandle<S> = {
  update?(state: S): void;
  tick?(dt: number, elapsed: number): void;
};

export type CameraView = {
  position: readonly [number, number, number];
  target?: readonly [number, number, number];
  /** Radius around the target that must stay in view at any width. The camera backs away on narrow screens. */
  fit?: number;
};

type Props<S> = {
  /** Builds the scene once per mount, language and theme. Keep it free of React state; read state in `update`. */
  build: (ctx: SceneContext) => SceneHandle<S>;
  state: S;
  view: CameraView;
  label: Bi;
  height?: number;
  /** Lets the student turn the scene by dragging. */
  orbit?: boolean;
  /** Called with the `userData.pick` of the nearest tapped object, or null for empty space. */
  onPick?: (id: string | null) => void;
};

const TAP_PX = 6;
const FOV = 40;

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  return Object.fromEntries(
    Object.entries(VARS).map(([k, v]) => [k, new THREE.Color(css.getPropertyValue(v).trim() || "#888")]),
  ) as Palette;
}

function useThemeKey() {
  const [key, setKey] = useState(() => document.documentElement.dataset.theme ?? "");
  useEffect(() => {
    const mo = new MutationObserver(() => setKey(document.documentElement.dataset.theme ?? ""));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return key;
}

function makeLabel(text: string, font: string, o: LabelOptions, fallback: THREE.Color): THREE.Sprite {
  const px = 64;
  const pad = o.background ? px * 0.35 : px * 0.1;
  const lines = text.split("\n");
  const weight = o.bold ? 700 : 500;
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = `${weight} ${px}px ${font}`;
  const w = Math.ceil(Math.max(...lines.map((l) => measure.measureText(l).width)) + pad * 2);
  const h = Math.ceil(lines.length * px * 1.25 + pad * 2 - px * 0.25);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  if (o.background) {
    g.fillStyle = `#${o.background.getHexString()}`;
    g.beginPath();
    g.roundRect(0, 0, w, h, px * 0.3);
    g.fill();
  }
  g.font = `${weight} ${px}px ${font}`;
  g.fillStyle = `#${(o.color ?? fallback).getHexString()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, w / 2, pad + px * 0.5 + i * px * 1.25));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const size = o.size ?? 0.4;
  const scale = size / px;
  sprite.scale.set(w * scale, h * scale, 1);
  return sprite;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
}

function pickId(o: THREE.Object3D | null): string | null {
  for (let n = o; n; n = n.parent) if (typeof n.userData.pick === "string") return n.userData.pick;
  return null;
}

/**
 * A three.js canvas inside a lesson. It sizes itself to its box, keeps `view.fit` in frame at every width,
 * renders only while on screen, rebuilds when the language or theme changes, and frees the GPU on unmount.
 */
export function ThreeView<S>({ build, state, view, label, height = 360, orbit = true, onPick }: Props<S>) {
  const t = useT();
  const lang = useLang();
  const theme = useThemeKey();
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<SceneHandle<S> | null>(null);
  const pickRef = useRef<(x: number, y: number) => string | null>(() => null);
  const press = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.prepend(renderer.domElement);

    const colors = readPalette(el);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 500);
    const target = new THREE.Vector3(...(view.target ?? [0, 0, 0]));
    const home = new THREE.Vector3(...view.position);
    camera.position.copy(home);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(target);
    controls.enabled = orbit;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !reduced;
    controls.dampingFactor = 0.08;

    scene.add(new THREE.HemisphereLight(0xffffff, colors.panel2.clone(), 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(4, 8, 6);
    scene.add(sun);

    const font = getComputedStyle(el).getPropertyValue("--font").trim() || "system-ui, sans-serif";
    const ctx: SceneContext = {
      scene,
      camera,
      controls,
      colors,
      reduced,
      t,
      label: (text, o = {}) => makeLabel(text, font, o, colors.text),
    };
    handle.current = build(ctx);
    handle.current.update?.(stateRef.current);

    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (view.fit) {
        const half = THREE.MathUtils.degToRad(FOV / 2);
        const need = view.fit / Math.sin(Math.min(half, Math.atan(Math.tan(half) * camera.aspect)));
        const dir = home.clone().sub(target);
        camera.position.copy(target).add(dir.setLength(Math.max(dir.length(), need)));
      }
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    let visible = false;
    const io = new IntersectionObserver((es) => (visible = es.some((e) => e.isIntersecting)));
    io.observe(el);

    const ray = new THREE.Raycaster();
    pickRef.current = (cx, cy) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
      for (const hit of ray.intersectObjects(scene.children, true)) {
        const id = pickId(hit.object);
        if (id) return id;
      }
      return null;
    };

    const start = performance.now();
    let last = start;
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible) return;
      handle.current?.tick?.(dt, (now - start) / 1000);
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      disposeTree(scene);
      renderer.dispose();
      renderer.domElement.remove();
      handle.current = null;
      pickRef.current = () => null;
    };
    // `build` and `view` are read once per mount, language and theme; `state` flows through `update`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, theme]);

  useEffect(() => handle.current?.update?.(state), [state]);

  const down = (e: ReactPointerEvent) => (press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false });
  const move = (e: ReactPointerEvent) => {
    const p = press.current;
    if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) >= TAP_PX) p.moved = true;
  };
  const up = (e: ReactPointerEvent) => {
    const p = press.current;
    press.current = null;
    if (p && p.id === e.pointerId && !p.moved) onPickRef.current?.(pickRef.current(e.clientX, e.clientY));
  };

  return (
    <div
      ref={host}
      className={onPick ? "three-view pickable" : "three-view"}
      style={{ height }}
      role="img"
      aria-label={t(label)}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => (press.current = null)}
    >
      {failed && (
        <p className="three-failed">
          {t({ en: "This browser can't show 3D graphics (WebGL).", ja: "このブラウザでは3Dグラフィックス（WebGL）を表示できません。" })}
        </p>
      )}
    </div>
  );
}
