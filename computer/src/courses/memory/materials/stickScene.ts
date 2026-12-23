import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BOARD_LAYERS, FINGER_W_MM, NOTCH, PARTS, PART_IDS, STICK_MM, fingerXs, isFaded, placed, type BoardLayer, type Box3, type PartId, type Vec3 } from "./stick";

export type StickScene = {
  setApart(apart: boolean): void;
  setPicked(id: PartId | null): void;
  /** Where a point of a piece is drawn, in CSS px from the top left of the canvas. `at` is a fraction of the piece's box. */
  project(id: PartId, piece: number, at: Vec3): { x: number; y: number };
  size(): { w: number; h: number };
  /** Draws a frame, for when something outside the scene moved, like the labels after a language change. */
  refresh(): void;
  dispose(): void;
};

/** `pick(null)` means a click on empty space. */
type Events = { pick(id: PartId | null): void; frame(): void };

/** The camera looks at this point, a little below the middle of the stick so the parts below it fit when apart. */
const TARGET = new THREE.Vector3(STICK_MM.w / 2, 9, -4);
const VIEW = { fov: 22, distance: 275, azimuth: 0.4, polar: 1.02 };
const TURN = { azimuth: 0.95, minPolar: 0.9, maxPolar: 1.75 };
/** While a part is picked, every other part fades: it turns see-through and loses most of its color. The picked part keeps its own look. */
const FADED = { opacity: 0.55, saturation: 0.15 };
const fadeOf = (id: PartId, picked: PartId | null) => (isFaded(id, picked) ? 1 : 0);
const EASE_PER_S = 7;
const CLICK_SLOP_PX = 5;
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How faded each material is, from 0 (as built) to 1 (fully faded). The shader reads it to pull the color toward gray. */
const fadeUniform = new WeakMap<THREE.Material, { value: number }>();

/** A faded material blends and stops writing depth, so it never hides the opaque picked part behind it. */
function setFade(m: THREE.MeshStandardMaterial, fade: number) {
  fadeUniform.get(m)!.value = fade;
  m.opacity = 1 - fade * (1 - FADED.opacity);
  const faded = fade > 0;
  if (m.transparent === faded) return;
  m.transparent = faded;
  m.depthWrite = !faded;
  m.needsUpdate = true;
}

const COLOR = {
  coating: "#1d6b45",
  trace: "#2c8a5a",
  pad: "#c9a45c",
  copper: "#e08a55",
  fiberglass: "#d8cc96",
  epoxy: "#26262d",
  mark: "#6b6b78",
  gold: "#ffcf6b",
};

function boardShape(): THREE.Shape {
  const { w, h } = STICK_MM;
  const left = NOTCH.min.x;
  const right = NOTCH.min.x + NOTCH.size.x;
  return new THREE.Shape()
    .moveTo(0, 0)
    .lineTo(left, 0)
    .lineTo(left, NOTCH.size.y)
    .lineTo(right, NOTCH.size.y)
    .lineTo(right, 0)
    .lineTo(w, 0)
    .lineTo(w, h)
    .lineTo(0, h)
    .closePath();
}

/** The green coating with the copper traces showing through, and bare pads where the chips sit. One texture pixel per 0.1 mm. */
function coatingTexture(): THREE.CanvasTexture {
  const px = 10;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(STICK_MM.w * px);
  canvas.height = Math.round(STICK_MM.h * px);
  const g = canvas.getContext("2d")!;
  const X = (mm: number) => mm * px;
  const Y = (mm: number) => (STICK_MM.h - mm) * px;
  g.fillStyle = COLOR.coating;
  g.fillRect(0, 0, canvas.width, canvas.height);

  g.strokeStyle = COLOR.trace;
  g.lineWidth = 0.25 * px;
  g.beginPath();
  for (const { box } of PARTS.chips)
    for (let dx = 1.8; dx < box.size.x; dx += 2.6) {
      g.moveTo(X(box.min.x + dx), Y(box.min.y));
      g.lineTo(X(box.min.x + dx), Y(PARTS.contacts[0]!.box.size.y + 0.6));
    }
  for (const y of [STICK_MM.h - 2.6, STICK_MM.h - 3.6]) {
    g.moveTo(X(3), Y(y));
    g.lineTo(X(STICK_MM.w - 3), Y(y));
  }
  g.stroke();

  g.fillStyle = COLOR.pad;
  const pads = (b: Box3, cols: number, rows: number) => {
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        g.beginPath();
        g.arc(X(b.min.x + ((c + 0.5) * b.size.x) / cols), Y(b.min.y + ((r + 0.5) * b.size.y) / rows), 0.3 * px, 0, Math.PI * 2);
        g.fill();
      }
  };
  for (const { box } of PARTS.chips) pads(box, 6, 13);
  pads(PARTS.spd[0]!.box, 4, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1 / STICK_MM.w, 1 / STICK_MM.h);
  return texture;
}

/** The top of a chip: black epoxy with the dot that marks pin 1 and a faint printed code. */
function chipTopTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 232;
  canvas.height = 268;
  const g = canvas.getContext("2d")!;
  g.fillStyle = COLOR.epoxy;
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = COLOR.mark;
  g.beginPath();
  g.arc(26, 26, 9, 0, Math.PI * 2);
  g.fill();
  for (const [x, y, w] of [[50, 112, 132], [64, 142, 104], [78, 172, 76]] as const) g.fillRect(x, y, w, 10);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Graying happens after the texture is sampled, so printed chip tops and the board's traces fade too. Metals reflect `diffuseColor`, so gold and copper gray as well. */
function standard(color: string, roughness: number, metalness = 0, map?: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ color: map ? "#ffffff" : color, roughness, metalness, map, envMapIntensity: metalness ? 2.6 : 1 });
  const uFade = { value: 0 };
  fadeUniform.set(m, uFade);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = uFade;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uFade;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float fadeGray = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(fadeGray), uFade * ${(1 - FADED.saturation).toFixed(3)});`,
      );
  };
  return m;
}

export function createStickScene(host: HTMLElement, on: Events): StickScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.className = "materials-stick-canvas";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  const sun = new THREE.DirectionalLight("#ffffff", 1.4);
  sun.position.set(-40, 140, 180);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(VIEW.fov, 640 / 392, 10, 2000);
  camera.position.setFromSphericalCoords(VIEW.distance, VIEW.polar, VIEW.azimuth).add(TARGET);
  camera.lookAt(TARGET);

  const coatingMap = coatingTexture();
  coatingMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const chipTopMap = chipTopTexture();
  const textures = [env, coatingMap, chipTopMap];

  const coatingFace = standard(COLOR.coating, 0.45, 0, coatingMap);
  const coatingSide = standard(COLOR.coating, 0.45);
  const layerMaterial: Record<BoardLayer, THREE.MeshStandardMaterial[]> = {
    coating: [coatingFace, coatingSide],
    copper: [standard(COLOR.copper, 0.45, 1)],
    fiberglass: [standard(COLOR.fiberglass, 0.85)],
  };
  const chipBody = standard(COLOR.epoxy, 0.55);
  const chipTop = standard(COLOR.epoxy, 0.55, 0, chipTopMap);
  const spdBody = standard(COLOR.epoxy, 0.55);
  const gold = standard(COLOR.gold, 0.4, 1);

  /** Every material of each part. No two parts share one, so each part lights up or fades on its own. */
  const partMaterials: Record<PartId, THREE.MeshStandardMaterial[]> = {
    board: [...new Set(Object.values(layerMaterial).flat())],
    chips: [chipBody, chipTop],
    contacts: [gold],
    spd: [spdBody],
  };
  const materials = Object.values(partMaterials).flat();
  const geometries: THREE.BufferGeometry[] = [];
  const geometry = <G extends THREE.BufferGeometry>(g: G) => (geometries.push(g), g);

  const shape = boardShape();
  const chipGeometry = geometry(new RoundedBoxGeometry(PARTS.chips[0]!.box.size.x, PARTS.chips[0]!.box.size.y, PARTS.chips[0]!.box.size.z, 2, 0.25));
  const spdSize = PARTS.spd[0]!.box.size;
  const spdGeometry = geometry(new RoundedBoxGeometry(spdSize.x, spdSize.y, spdSize.z, 2, 0.15));
  const strip = PARTS.contacts[0]!.box.size;
  const fingerRise = 0.3;
  const fingerGeometry = geometry(new THREE.BoxGeometry(FINGER_W_MM, strip.y - fingerRise, strip.z));
  /** An unseen box over each strip, so a click between two fingers still picks the contacts. */
  const stripGeometry = geometry(new THREE.BoxGeometry(strip.x, strip.y, strip.z));
  const hidden = new THREE.MeshBasicMaterial({ visible: false });

  const centered = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], size: Vec3) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(size.x / 2, size.y / 2, size.z / 2);
    return mesh;
  };

  /** The meshes of one piece, placed in the piece's own box: (0, 0, 0) is its `box.min`. */
  const pieceMeshes: Record<PartId, (box: Box3, i: number) => THREE.Object3D[]> = {
    board: (box, i) => {
      const layer = BOARD_LAYERS[i]!;
      const mats = layerMaterial[layer];
      return [new THREE.Mesh(geometry(new THREE.ExtrudeGeometry(shape, { depth: box.size.z, bevelEnabled: false })), mats.length > 1 ? mats : mats[0])];
    },
    /** RoundedBoxGeometry keeps BoxGeometry's face groups, and the fifth one faces +z. */
    chips: (box) => [centered(chipGeometry, [chipBody, chipBody, chipBody, chipBody, chipTop, chipBody], box.size)],
    spd: (box) => [centered(spdGeometry, spdBody, box.size)],
    contacts: (box) => {
      const xs = fingerXs(box);
      const fingers = new THREE.InstancedMesh(fingerGeometry, gold, xs.length);
      const m = new THREE.Matrix4();
      xs.forEach((x, i) => fingers.setMatrixAt(i, m.makeTranslation(x - box.min.x + FINGER_W_MM / 2, fingerRise + (box.size.y - fingerRise) / 2, box.size.z / 2)));
      return [fingers, centered(stripGeometry, hidden, box.size)];
    },
  };

  type Moving = { group: THREE.Group; id: PartId; piece: number; target: THREE.Vector3 };
  const moving: Moving[] = [];
  const pickable: THREE.Object3D[] = [];
  for (const id of PART_IDS)
    PARTS[id].forEach((piece, i) => {
      const group = new THREE.Group();
      group.position.set(piece.box.min.x, piece.box.min.y, piece.box.min.z);
      for (const mesh of pieceMeshes[id](piece.box, i)) {
        mesh.userData.part = id;
        group.add(mesh);
        pickable.push(mesh);
      }
      scene.add(group);
      moving.push({ group, id, piece: i, target: group.position.clone() });
    });

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.rotateSpeed = 0.7;
  controls.minAzimuthAngle = -TURN.azimuth;
  controls.maxAzimuthAngle = TURN.azimuth;
  const freePolar = () => {
    controls.minPolarAngle = TURN.minPolar;
    controls.maxPolarAngle = TURN.maxPolar;
  };
  freePolar();
  controls.update();
  /** OrbitControls sets `none`, which also blocks page scrolling. Vertical swipes scroll the page instead of tilting. */
  canvas.style.touchAction = "pan-y pinch-zoom";

  let picked: PartId | null = null;
  let width = 1;
  let height = 1;
  let frameId = 0;
  let last = 0;
  const request = () => {
    if (!frameId) frameId = requestAnimationFrame(frame);
  };

  /** Moves every piece and every part's fade one step toward its target. Returns whether anything still moves. */
  function ease(dt: number): boolean {
    const k = 1 - Math.exp(-EASE_PER_S * dt);
    let busy = false;
    for (const { group, target } of moving) {
      if (group.position.distanceTo(target) < 0.02) group.position.copy(target);
      else {
        group.position.lerp(target, k);
        busy = true;
      }
    }
    for (const id of PART_IDS) {
      const target = fadeOf(id, picked);
      for (const m of partMaterials[id]) {
        const fade = fadeUniform.get(m)!.value;
        const near = Math.abs(target - fade) < 0.01;
        setFade(m, near ? target : fade + (target - fade) * k);
        busy ||= !near;
      }
    }
    return busy;
  }

  function frame(now: number) {
    frameId = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    const turning = controls.update();
    const easing = ease(dt);
    renderer.render(scene, camera);
    on.frame();
    last = turning || easing ? now : 0;
    if (last) request();
  }

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function partAt(e: PointerEvent): PartId | null {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickable, false)[0];
    return hit ? (hit.object.userData.part as PartId) : null;
  }

  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY };
    if (e.pointerType === "touch") controls.minPolarAngle = controls.maxPolarAngle = controls.getPolarAngle();
    else freePolar();
    canvas.style.cursor = "grabbing";
  };
  const onUp = (e: PointerEvent) => {
    const click = down !== null && Math.hypot(e.clientX - down.x, e.clientY - down.y) < CLICK_SLOP_PX;
    down = null;
    const id = click ? partAt(e) : null;
    canvas.style.cursor = id ? "pointer" : "grab";
    if (click) on.pick(id);
  };
  const onCancel = () => {
    down = null;
  };
  const onMove = (e: PointerEvent) => {
    if (!down) canvas.style.cursor = partAt(e) ? "pointer" : "grab";
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointermove", onMove);
  controls.addEventListener("change", request);

  const point = new THREE.Vector3();
  return {
    setApart(apart) {
      const snap = reducedMotion();
      for (const m of moving) {
        const { min } = placed(PARTS[m.id][m.piece]!, apart);
        m.target.set(min.x, min.y, min.z);
        if (snap) m.group.position.copy(m.target);
      }
      request();
    },
    setPicked(next) {
      picked = next;
      const snap = reducedMotion();
      if (snap) for (const id of PART_IDS) for (const m of partMaterials[id]) setFade(m, fadeOf(id, next));
      request();
    },
    project(id, piece, at) {
      const { group } = moving.find((m) => m.id === id && m.piece === piece)!;
      const { size } = PARTS[id][piece]!.box;
      point.set(group.position.x + at.x * size.x, group.position.y + at.y * size.y, group.position.z + at.z * size.z).project(camera);
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
    },
    size: () => ({ w: width, h: height }),
    refresh: request,
    dispose() {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointermove", onMove);
      controls.dispose();
      for (const d of [...geometries, ...materials, hidden, ...textures]) d.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
