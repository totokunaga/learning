import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  BUMP,
  CAPS,
  DIES,
  KEY_NOTCHES,
  LID_CAVITY,
  LID_GOLD,
  LID_OUTLINE,
  LID_PLATEAU,
  LID_SKIRT,
  PACKAGE_MM,
  PADS,
  PAD_SIZE,
  PARTS,
  PIN1_TRIANGLE,
  SEALANT,
  UNDERFILL_MARGIN,
  Z,
  Z_TOP,
  bumpGrid,
  liftOf,
  rectSize,
  type PartId,
  type Point,
  type Rect,
} from "./chip3d";

export interface ChipScene {
  setExplode(amount: number): void;
  setActive(part: PartId | null): void;
  pick(clientX: number, clientY: number): PartId | null;
  zoomBy(factor: number): void;
  resetView(): void;
  dispose(): void;
}

const HALF = PACKAGE_MM / 2;
/** Package coordinates (x right, y down in the top view, z up) to three.js (y up). A rotation, not a mirror. */
const toWorld = new THREE.Matrix4().set(1, 0, 0, -HALF, 0, 0, 1, 0, 0, -1, 0, HALF, 0, 0, 0, 1);
const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(toWorld);

const HOME = { position: new THREE.Vector3(40, 30, 64), target: new THREE.Vector3(0, 4, 0) };
const LID_STEP = 0.5;
/** Below this width-to-height ratio the view widens so the whole package still fits. */
const WIDE_ASPECT = 1.5;
const LABEL_LINES = [
  { text: "AMD", size: 3.2, y: 11.6, weight: 900 },
  { text: "RYZEN", size: 4.6, y: 17.2, weight: 900 },
  { text: "AMD Ryzen 9 7950X", size: 1.7, y: 22.6, weight: 800, italic: true },
];

function shapeOf(points: readonly Point[], holes: readonly (readonly Point[])[] = []): THREE.Shape {
  const shape = new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, p.y)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p.x, p.y))));
  return shape;
}

const rectPoints = (r: Rect, radius = 0): Point[] => {
  if (radius === 0)
    return [
      { x: r.x0, y: r.y0 },
      { x: r.x1, y: r.y0 },
      { x: r.x1, y: r.y1 },
      { x: r.x0, y: r.y1 },
    ];
  const pts: Point[] = [];
  const cs = [
    [r.x1 - radius, r.y0 + radius, -Math.PI / 2],
    [r.x1 - radius, r.y1 - radius, 0],
    [r.x0 + radius, r.y1 - radius, Math.PI / 2],
    [r.x0 + radius, r.y0 + radius, Math.PI],
  ] as const;
  for (const [cx, cy, a0] of cs)
    for (let k = 0; k <= 6; k++) {
      const a = a0 + (k / 6) * (Math.PI / 2);
      pts.push({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });
    }
  return pts;
};

/** A flat shape in package coordinates, extruded upward from `bottom` by `height`. */
function slab(shape: THREE.Shape, bottom: number, height: number, bevel = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, height - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, bottom + bevel);
  g.applyMatrix4(toWorld);
  return g;
}

function substrateShape(): THREE.Shape {
  const s = new THREE.Shape();
  const [topKey, bottomKey] = KEY_NOTCHES as [(typeof KEY_NOTCHES)[0], (typeof KEY_NOTCHES)[0]];
  s.moveTo(0, 0);
  s.lineTo(topKey.at.x - topKey.r, 0);
  s.absarc(topKey.at.x, 0, topKey.r, Math.PI, 0, true);
  s.lineTo(PACKAGE_MM, 0);
  s.lineTo(PACKAGE_MM, PACKAGE_MM);
  s.lineTo(bottomKey.at.x + bottomKey.r, PACKAGE_MM);
  s.absarc(bottomKey.at.x, PACKAGE_MM, bottomKey.r, 0, Math.PI, true);
  s.lineTo(0, PACKAGE_MM);
  s.closePath();
  return s;
}

function labelTexture(): THREE.CanvasTexture {
  const px = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = PACKAGE_MM * px;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgba(38, 40, 44, 0.9)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const l of LABEL_LINES) {
    ctx.font = `${l.italic ? "italic " : ""}${l.weight} ${l.size * px}px "Helvetica Neue", Arial, sans-serif`;
    ctx.fillText(l.text, HALF * px, l.y * px);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

interface Look {
  material: THREE.MeshStandardMaterial;
  opacity: number;
}

export function createChipScene(host: HTMLElement, accent: string, reducedMotion: boolean): ChipScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMappingExposure = 0.9;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 0.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(30, 60, 40);
  scene.add(sun);
  const under = new THREE.DirectionalLight(0xffffff, 1.1);
  under.position.set(-20, -50, -30);
  scene.add(under);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 1000);
  camera.position.copy(HOME.position);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME.target);
  controls.enableDamping = !reducedMotion;
  controls.zoomToCursor = true;
  controls.minDistance = 1.5;
  controls.maxDistance = 220;
  controls.update();

  const groups = {} as Record<PartId, THREE.Group>;
  const looks = {} as Record<PartId, Look[]>;
  const pickable: THREE.Object3D[] = [];
  const disposables: { dispose(): void }[] = [pmrem, room];

  for (const part of PARTS) {
    groups[part] = new THREE.Group();
    looks[part] = [];
    scene.add(groups[part]);
  }

  const material = (part: PartId, params: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(params);
    looks[part].push({ material: m, opacity: params.opacity ?? 1 });
    disposables.push(m);
    return m;
  };

  const add = (part: PartId, geometry: THREE.BufferGeometry, mat: THREE.Material, pick = true) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.userData.part = part;
    groups[part].add(mesh);
    disposables.push(geometry);
    if (pick) pickable.push(mesh);
    return mesh;
  };

  const instanced = (part: PartId, geometry: THREE.BufferGeometry, mat: THREE.Material, places: THREE.Matrix4[], pick: boolean) => {
    const mesh = new THREE.InstancedMesh(geometry, mat, places.length);
    places.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.userData.part = part;
    groups[part].add(mesh);
    disposables.push(geometry);
    if (pick) pickable.push(mesh);
    return mesh;
  };

  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(hidden);
  const proxy = (part: PartId, r: Rect, bottom: number, height: number) => add(part, slab(shapeOf(rectPoints(r)), bottom, height), hidden);

  // Substrate, its pin-1 triangle and the LGA pads underneath.
  add("substrate", slab(substrateShape(), 0, Z.substrate), material("substrate", { color: 0x00566c, roughness: 0.5, metalness: 0.05 }));
  const gold = material("substrate", { color: 0xd8b25a, roughness: 0.3, metalness: 1 });
  add(
    "substrate",
    slab(shapeOf([{ x: 0.15, y: 0.15 }, { x: PIN1_TRIANGLE, y: 0.15 }, { x: 0.15, y: PIN1_TRIANGLE }]), Z.substrate, 0.01),
    gold,
  );
  const padGeom = new THREE.BoxGeometry(PAD_SIZE.w, Z.pad, PAD_SIZE.d);
  instanced(
    "pads",
    padGeom,
    material("pads", { color: 0xe0b85a, roughness: 0.28, metalness: 1 }),
    PADS.map((p) => new THREE.Matrix4().setPosition(at(p.x, p.y, -Z.pad / 2))),
    true,
  );

  // Capacitors: a ceramic body with metal terminals on its two ends.
  const capBody = new THREE.BoxGeometry(1, Z.cap, 1);
  const capEnd = new THREE.BoxGeometry(1, Z.cap * 1.02, 1);
  const bodies: THREE.Matrix4[] = [];
  const ends: THREE.Matrix4[] = [];
  for (const c of CAPS) {
    const { w, d } = rectSize(c);
    const cx = (c.x0 + c.x1) / 2;
    const cy = (c.y0 + c.y1) / 2;
    const zc = Z.substrate + Z.cap / 2;
    bodies.push(new THREE.Matrix4().compose(at(cx, cy, zc), new THREE.Quaternion(), new THREE.Vector3(w * 0.7, 1, d)));
    for (const side of [-1, 1])
      ends.push(
        new THREE.Matrix4().compose(at(cx + side * w * 0.38, cy, zc), new THREE.Quaternion(), new THREE.Vector3(w * 0.24, 1, d * 1.01)),
      );
  }
  instanced("caps", capBody, material("caps", { color: 0xd3b58a, roughness: 0.65, metalness: 0 }), bodies, true);
  instanced("caps", capEnd, material("caps", { color: 0xd9dbe0, roughness: 0.3, metalness: 1 }), ends, true);

  // Underfill, bumps and dies.
  const bumpGeom = new THREE.CylinderGeometry(BUMP.diameter / 2, BUMP.diameter / 2, Z.bump, 6);
  const bumpMat = material("bumps", { color: 0xc9ccd2, roughness: 0.35, metalness: 1 });
  const dieMat = { ccd: material("ccd", { color: 0x122531, roughness: 0.12, metalness: 0.35 }), iod: material("iod", { color: 0x122531, roughness: 0.12, metalness: 0.35 }) };
  const underfillMat = material("underfill", { color: 0x8d9296, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false });
  const solderMat = material("solder", { color: 0xbfc4cc, roughness: 0.45, metalness: 1 });
  for (const die of DIES) {
    const r = die.rect;
    const m = UNDERFILL_MARGIN;
    add("underfill", slab(shapeOf(rectPoints({ x0: r.x0 - m, y0: r.y0 - m, x1: r.x1 + m, y1: r.y1 + m }, m)), Z.substrate, Z.bump + 0.12), underfillMat);
    instanced(
      "bumps",
      bumpGeom,
      bumpMat,
      bumpGrid(r).map((p) => new THREE.Matrix4().setPosition(at(p.x, p.y, Z.substrate + Z.bump / 2))),
      false,
    );
    proxy("bumps", r, Z.substrate, Z.bump);
    add(die.part, slab(shapeOf(rectPoints(r)), Z_TOP.bumps, Z.die), dieMat[die.part]);
    add("solder", slab(shapeOf(rectPoints(r, 0.2)), Z_TOP.die, Z.solder), solderMat);
  }

  // Sealant dots under the lid's feet.
  const sealMat = material("sealant", { color: 0x2b2d31, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.9 });
  for (const s of SEALANT) {
    const g = new THREE.CylinderGeometry(s.r, s.r, Z.sealant, 24);
    g.applyMatrix4(new THREE.Matrix4().setPosition(at(s.at.x, s.at.y, Z.substrate + Z.sealant / 2)));
    add("sealant", g, sealMat);
  }

  // Lid: a skirt around the cavity, the plate, the raised plateau, the printed label and the gold patch underneath.
  const lidBottom = Z.substrate + Z.sealant;
  const flangeTop = Z_TOP.lid - LID_STEP;
  const nickel = material("lid", { color: 0xc9ccd2, roughness: 0.5, metalness: 1 });
  const nickelSmooth = material("lid", { color: 0xd2d5da, roughness: 0.28, metalness: 1 });
  add("lid", slab(shapeOf(LID_OUTLINE, [[...rectPoints(LID_CAVITY, 1)].reverse()]), lidBottom, LID_SKIRT), nickel);
  add("lid", slab(shapeOf(LID_OUTLINE), Z_TOP.solder, flangeTop - Z_TOP.solder), nickel);
  add("lid", slab(shapeOf(LID_PLATEAU), flangeTop, LID_STEP, 0.08), nickelSmooth);
  const label = labelTexture();
  disposables.push(label);
  const labelMat = material("lid", { map: label, transparent: true, roughness: 0.6, metalness: 0.2, depthWrite: false });
  const labelGeom = new THREE.PlaneGeometry(PACKAGE_MM, PACKAGE_MM);
  labelGeom.rotateX(-Math.PI / 2);
  labelGeom.translate(0, Z_TOP.lid + 0.005, 0);
  add("lid", labelGeom, labelMat, false);
  const goldGeom = new THREE.PlaneGeometry(rectSize(LID_GOLD).w, rectSize(LID_GOLD).d);
  goldGeom.rotateX(Math.PI / 2);
  goldGeom.translate(0, Z_TOP.solder - 0.005, 0);
  add("lid", goldGeom, material("lid", { color: 0xd9a740, roughness: 0.35, metalness: 1, side: THREE.DoubleSide }), false);

  // State, animation and rendering.
  let explodeTarget = 0;
  let explodeNow = 0;
  let accentColor = new THREE.Color(accent);

  const applyLooks = (active: PartId | null) => {
    for (const part of PARTS)
      for (const look of looks[part]) {
        const m = look.material;
        const dim = active !== null && part !== active;
        m.opacity = dim ? look.opacity * 0.16 : look.opacity;
        m.transparent = dim || look.opacity < 1 || m.map !== null;
        m.depthWrite = !m.transparent;
        m.emissive.copy(active === part ? accentColor : new THREE.Color(0));
        m.emissiveIntensity = active === part ? 0.35 : 0;
        m.needsUpdate = true;
      }
  };

  const placeGroups = () => {
    for (const part of PARTS) groups[part].position.y = liftOf(part, explodeNow);
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.zoom = Math.min(1, camera.aspect / WIDE_ASPECT);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let frame = 0;
  const tick = () => {
    frame = requestAnimationFrame(tick);
    if (explodeNow !== explodeTarget) {
      const next = reducedMotion ? explodeTarget : explodeNow + (explodeTarget - explodeNow) * 0.18;
      explodeNow = Math.abs(next - explodeTarget) < 0.001 ? explodeTarget : next;
      placeGroups();
    }
    controls.update();
    renderer.render(scene, camera);
  };
  tick();

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  return {
    setExplode(amount) {
      explodeTarget = amount;
    },
    setActive(part) {
      accentColor = new THREE.Color(getComputedStyle(host).getPropertyValue("--accent").trim() || accent);
      applyLooks(part);
    },
    pick(clientX, clientY) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickable, false)[0];
      return (hit?.object.userData.part as PartId | undefined) ?? null;
    },
    zoomBy(factor) {
      const offset = camera.position.clone().sub(controls.target).multiplyScalar(1 / factor);
      const len = THREE.MathUtils.clamp(offset.length(), controls.minDistance, controls.maxDistance);
      camera.position.copy(controls.target).add(offset.setLength(len));
    },
    resetView() {
      camera.position.copy(HOME.position);
      controls.target.copy(HOME.target);
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
