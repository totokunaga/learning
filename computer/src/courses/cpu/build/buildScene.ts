import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { PartKind } from "./game";

export interface BuildScene {
  show(parts: readonly PartKind[]): void;
  dispose(): void;
}

const COLOR = {
  sand: 0xd6bd86,
  quartz: 0xf3ecdc,
  silicon: 0x8f98a6,
  mirror: 0x9aa4b6,
  pType: 0xd99a2b,
  nType: 0x3a9fd8,
  electron: 0x38bdf8,
  accent: 0x5eead4,
  accent2: 0xa78bfa,
  warn: 0xfbbf24,
  oxide: 0xe2e8f0,
  metal: 0x9399a4,
  copper: 0xc87533,
  gold: 0xd8b25a,
  die: 0x14283a,
  board: 0x1d2433,
  block: 0x2f384c,
  off: 0x3b4558,
  substrate: 0x00566c,
} as const;

type Look = { color: number; rough?: number; metal?: number; glow?: number; opacity?: number };

const mat = ({ color, rough = 0.5, metal = 0, glow = 0, opacity = 1 }: Look) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: metal,
    emissive: glow ? color : 0,
    emissiveIntensity: glow,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity === 1,
  });

/** A box whose bottom face is centered on (x, y, z), so scaling its height keeps it standing on y. */
function box(w: number, h: number, d: number, look: Look, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), mat(look));
  m.position.set(x, y, z);
  return m;
}

function cylinder(r: number, h: number, look: Look, x = 0, y = 0, z = 0, rTop = r, segments = 40): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, segments).translate(0, h / 2, 0), mat(look));
  m.position.set(x, y, z);
  return m;
}

function rod(from: THREE.Vector3, to: THREE.Vector3, r: number, look: Look): THREE.Mesh {
  const along = to.clone().sub(from);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, along.length(), 12), mat(look));
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());
  return m;
}

function group(...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  g.add(...children);
  return g;
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function label(text: string, w: number, d: number, y: number, x = 0, z = 0): THREE.Mesh {
  const px = 128;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(px * (w / d));
  canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f4f6fb";
  ctx.font = `800 ${px * 0.62}px "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, px / 2 + px * 0.04);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(x, y + 0.002, z);
  return plane;
}

function sand(): THREE.Group {
  const profile = [
    [1.08, 0],
    [0.95, 0.08],
    [0.7, 0.26],
    [0.42, 0.48],
    [0.18, 0.6],
    [0, 0.62],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const pile = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), mat({ color: COLOR.sand, rough: 0.95 }));
  const rand = seeded(7);
  const grain = new THREE.IcosahedronGeometry(1, 0);
  const grains = [mat({ color: COLOR.sand, rough: 0.9 }), mat({ color: COLOR.quartz, rough: 0.35 })].map(
    (m) => new THREE.InstancedMesh(grain, m, 60),
  );
  const at = new THREE.Matrix4();
  for (let i = 0; i < 120; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 1.15;
    const k = profile.findIndex((p) => p.x <= r);
    const outer = profile[k - 1] ?? profile[0]!;
    const inner = profile[k] ?? profile[0]!;
    const y = r >= outer.x ? 0 : THREE.MathUtils.mapLinear(r, outer.x, inner.x, outer.y, inner.y);
    const s = 0.025 + rand() * 0.03;
    at.compose(
      new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 3, rand() * 3, 0)),
      new THREE.Vector3(s, s, s),
    );
    grains[i % 2]!.setMatrixAt(Math.floor(i / 2), at);
  }
  return group(pile, ...grains);
}

function ingot(): THREE.Group {
  const look = { color: COLOR.silicon, rough: 0.22, metal: 0.85 };
  return group(
    cylinder(0.32, 0.14, look, 0, 0, 0, 0.32),
    cylinder(0.32, 1.45, look, 0, 0.14),
    cylinder(0.32, 0.32, look, 0, 1.59, 0, 0.05),
    cylinder(0.03, 0.26, look, 0, 1.91),
    cylinder(0.06, 0.1, { color: COLOR.metal, rough: 0.4, metal: 0.6 }, 0, 2.17),
  );
}

function waferShape(): THREE.Shape {
  const s = new THREE.Shape();
  const notch = 0.05;
  s.absarc(0, 0, 1, Math.PI / 2 + notch, Math.PI / 2 - notch + Math.PI * 2, false);
  s.lineTo(0, 1 - 0.06);
  s.closePath();
  return s;
}

function wafer(): THREE.Group {
  const geo = new THREE.ExtrudeGeometry(waferShape(), { depth: 0.03, bevelEnabled: false, curveSegments: 48 });
  geo.rotateX(-Math.PI / 2);
  const look = mat({ color: COLOR.mirror, rough: 0.14, metal: 1 });
  const disc = (y: number, tilt: number, z: number) => {
    const m = new THREE.Mesh(geo, look);
    m.position.set(0, y, z);
    m.rotation.x = tilt;
    return m;
  };
  return group(disc(0, 0, 0), disc(0.07, 0, 0), box(1.3, 0.12, 0.28, { color: COLOR.block, rough: 0.6 }, 0, 0, -1.08), disc(0.93, 1.1, -1.5));
}

function doped(): THREE.Group {
  const cols = 5;
  const rows = 4;
  const gap = 0.42;
  const base = 0.24;
  const out = group(
    box(cols * gap + 0.2, 0.12, 0.5, { color: COLOR.block, rough: 0.7 }),
    box(cols * gap, rows * gap, 0.03, { color: COLOR.board, rough: 0.6 }, 0, 0.12, -0.14),
  );
  const dopants = new Set(["1,1", "3,2"]);
  const atom = (c: number, r: number) => new THREE.Vector3((c - (cols - 1) / 2) * gap, base + r * gap + 0.08, 0);
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const p = atom(c, r);
      const dopant = dopants.has(`${c},${r}`);
      const a = new THREE.Mesh(
        new THREE.SphereGeometry(dopant ? 0.12 : 0.1, 24, 16),
        mat(dopant ? { color: COLOR.nType, rough: 0.35 } : { color: COLOR.silicon, rough: 0.35, metal: 0.6 }),
      );
      a.position.copy(p);
      out.add(a);
      if (dopant) {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), mat({ color: COLOR.electron, glow: 1.4 }));
        e.position.copy(p).add(new THREE.Vector3(gap / 2, gap / 2, 0.02));
        out.add(e);
      }
      for (const [dc, dr] of [
        [1, 0],
        [0, 1],
      ] as const) {
        if (c + dc >= cols || r + dr >= rows) continue;
        const q = atom(c + dc, r + dr);
        const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, gap, 8), mat({ color: COLOR.oxide, rough: 0.5 }));
        bond.position.copy(p).add(q).multiplyScalar(0.5);
        if (dc) bond.rotation.z = Math.PI / 2;
        out.add(bond);
      }
    }
  return out;
}

function transistor(): THREE.Group {
  const sub = 0.6;
  const plug = { color: COLOR.metal, rough: 0.35, metal: 0.9 };
  return group(
    box(2, sub, 1, { color: COLOR.pType, rough: 0.6 }),
    box(0.52, 0.24, 1.002, { color: COLOR.nType, rough: 0.5 }, -0.66, sub - 0.238),
    box(0.52, 0.24, 1.002, { color: COLOR.nType, rough: 0.5 }, 0.66, sub - 0.238),
    box(0.82, 0.035, 1.004, { color: COLOR.electron, glow: 1.2 }, 0, sub - 0.033),
    box(0.84, 0.06, 1, { color: COLOR.oxide, rough: 0.2, opacity: 0.7 }, 0, sub),
    box(0.74, 0.32, 0.9, { color: COLOR.metal, rough: 0.3, metal: 0.8 }, 0, sub + 0.06),
    cylinder(0.07, 0.32, plug, -0.66, sub),
    cylinder(0.07, 0.32, plug, 0.66, sub),
    cylinder(0.07, 0.24, plug, 0, sub + 0.38),
  );
}

function clock(): THREE.Group {
  const out = group(
    box(2.3, 0.08, 0.6, { color: COLOR.board, rough: 0.7 }),
    box(2.3, 0.78, 0.04, { color: COLOR.board, rough: 0.6 }, 0, 0.08, -0.08),
  );
  const low = 0.22;
  const high = 0.7;
  const t = 0.05;
  const line = { color: COLOR.accent, rough: 0.4, glow: 0.6 };
  const rise = { color: COLOR.quartz, rough: 0.4, glow: 0.9 };
  const half = 0.27;
  let x = -1.08;
  for (let i = 0; i < 8; i++) {
    const y = i % 2 ? high : low;
    out.add(box(half + t, t, t, line, x + half / 2, y - t / 2));
    x += half;
    if (i < 7) out.add(box(t, high - low + t, t, i % 2 ? line : rise, x, low - t / 2));
  }
  return out;
}

function gate(): THREE.Group {
  const r = 0.4;
  const shape = new THREE.Shape();
  shape.moveTo(0, -r);
  shape.lineTo(-0.5, -r);
  shape.lineTo(-0.5, r);
  shape.lineTo(0, r);
  shape.absarc(0, 0, r, Math.PI / 2, -Math.PI / 2, true);
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }),
    mat({ color: COLOR.accent2, rough: 0.35, metal: 0.1 }),
  );
  const lift = 0.62;
  body.position.set(0, lift, -0.11);
  const bubble = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 12, 32), mat({ color: COLOR.accent2, rough: 0.35 }));
  bubble.position.set(r + 0.1, lift, 0);
  const pin = (x0: number, x1: number, y: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, x1 - x0, 12), mat({ color: COLOR.copper, rough: 0.3, metal: 1 }));
    m.rotation.z = Math.PI / 2;
    m.position.set((x0 + x1) / 2, y, 0);
    return m;
  };
  return group(
    box(1.6, 0.08, 0.5, { color: COLOR.board, rough: 0.7 }, 0.05),
    box(0.08, lift - r - 0.05, 0.08, { color: COLOR.metal, rough: 0.4, metal: 0.8 }, -0.25, 0.08),
    body,
    bubble,
    pin(-0.85, -0.53, lift - 0.2),
    pin(-0.85, -0.53, lift + 0.2),
    pin(r + 0.17, 0.9, lift),
  );
}

function adder(): THREE.Group {
  const out = group(box(2.3, 0.14, 0.95, { color: COLOR.die, rough: 0.15, metal: 0.35 }));
  const top = 0.14;
  const gold = { color: COLOR.gold, rough: 0.3, metal: 1 };
  const copper = { color: COLOR.copper, rough: 0.3, metal: 1 };
  for (let i = 0; i < 4; i++) {
    const x = 0.78 - i * 0.52;
    out.add(box(0.36, 0.1, 0.46, { color: COLOR.accent2, rough: 0.4 }, x, top));
    out.add(box(0.05, 0.03, 0.2, gold, x - 0.08, top, -0.38), box(0.05, 0.03, 0.2, gold, x + 0.08, top, -0.38));
    out.add(box(0.05, 0.03, 0.2, copper, x, top, 0.38));
    out.add(box(0.16, 0.03, 0.05, { color: COLOR.warn, rough: 0.4, glow: 0.4 }, x - 0.26, top, 0.08));
  }
  return out;
}

function register(): THREE.Group {
  const out = group(box(2.5, 0.08, 0.8, { color: COLOR.board, rough: 0.7 }));
  const bits = [0, 1, 1, 0, 1, 0, 1, 1];
  bits.forEach((bit, i) => {
    const x = (i - 3.5) * 0.29;
    out.add(box(0.22, 0.2, 0.32, { color: COLOR.block, rough: 0.45, metal: 0.3 }, x, 0.08, 0.05));
    out.add(cylinder(0.065, 0.04, bit ? { color: COLOR.accent, rough: 0.3, glow: 1.2 } : { color: COLOR.off, rough: 0.5 }, x, 0.28, 0.05));
    out.add(box(0.03, 0.04, 0.16, { color: COLOR.accent2, rough: 0.4 }, x, 0.08, -0.17));
  });
  out.add(box(2.3, 0.05, 0.06, { color: COLOR.accent2, rough: 0.4, glow: 0.35 }, 0, 0.08, -0.26));
  return out;
}

function core(): THREE.Group {
  const top = 0.12;
  const out = group(box(1.7, top, 1.7, { color: COLOR.die, rough: 0.15, metal: 0.35 }));
  const part = (name: string | null, w: number, d: number, color: number, x: number, z: number) => {
    const h = 0.1;
    out.add(box(w, h, d, { color, rough: 0.45 }, x, top, z));
    if (name) out.add(label(name, w * 0.9, Math.min(d * 0.9, w * 0.45), top + h, x, z));
  };
  part("ALU", 0.8, 0.5, COLOR.accent2, 0.3, 0.38);
  part("A", 0.28, 0.28, 0x0f766e, -0.5, 0.25);
  part("B", 0.28, 0.28, 0x0f766e, -0.5, 0.6);
  part("PC", 0.4, 0.26, 0x0369a1, -0.45, -0.55);
  part("IR", 0.4, 0.26, 0xa16207, 0.1, -0.55);
  part(null, 0.4, 0.5, 0x15803d, 0.6, -0.42);
  const bus = { color: COLOR.copper, rough: 0.3, metal: 1 };
  out.add(box(1.4, 0.025, 0.05, bus, 0, top, -0.18), box(0.05, 0.025, 1.0, bus, -0.15, top, 0.18));
  return out;
}

function pipeline(): THREE.Group {
  const out = group(box(2.5, 0.08, 0.8, { color: COLOR.board, rough: 0.7 }), box(2.4, 0.04, 0.3, { color: COLOR.block, rough: 0.5 }, 0, 0.08));
  [COLOR.electron, COLOR.accent2, COLOR.accent, COLOR.warn].forEach((color, i) => {
    const x = (i - 1.5) * 0.6;
    const look = { color, rough: 0.4, glow: 0.15 };
    out.add(box(0.06, 0.55, 0.06, look, x - 0.22, 0.08, 0.2), box(0.06, 0.55, 0.06, look, x - 0.22, 0.08, -0.2));
    out.add(box(0.06, 0.55, 0.06, look, x + 0.22, 0.08, 0.2), box(0.06, 0.55, 0.06, look, x + 0.22, 0.08, -0.2));
    out.add(box(0.52, 0.07, 0.46, look, x, 0.63));
    out.add(box(0.2, 0.2, 0.2, { color: COLOR.quartz, rough: 0.4 }, x, 0.12));
  });
  return out;
}

function chip(): THREE.Group {
  const out = group(box(1.8, 0.1, 1.8, { color: COLOR.substrate, rough: 0.5 }));
  const die = { color: COLOR.die, rough: 0.15, metal: 0.35 };
  out.add(box(0.62, 0.06, 0.4, die, -0.42, 0.1, -0.4), box(0.62, 0.06, 0.4, die, 0.42, 0.1, -0.4), box(0.9, 0.06, 0.55, die, 0, 0.1, 0.38));
  const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.18, 0), new THREE.Vector2(0, 0.18)]);
  const mark = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat({ color: COLOR.gold, rough: 0.3, metal: 1 }));
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(-0.85, 0.101, 0.85);
  out.add(mark);
  const cards = [COLOR.electron, COLOR.accent2, COLOR.warn];
  cards.forEach((color, i) => {
    const running = i === 1;
    const x = (i - 1) * 0.6;
    const card = box(0.44, 0.32, 0.04, { color, rough: 0.4, glow: running ? 0.6 : 0 }, x, running ? 1.05 : 0.9, -0.2);
    card.rotation.y = -(i - 1) * 0.35;
    out.add(card);
  });
  out.add(rod(new THREE.Vector3(0, 1.05, -0.2), new THREE.Vector3(-0.42, 0.16, -0.4), 0.025, { color: COLOR.accent2, rough: 0.4, glow: 1 }));
  return out;
}

const MODELS: Record<PartKind, () => THREE.Group> = {
  sand,
  ingot,
  wafer,
  doped,
  transistor,
  clock,
  gate,
  adder,
  register,
  core,
  pipeline,
  chip,
};

/** Wraps a model so it is 1 unit across at its widest, centered, with its bottom at y = 0. */
function normalized(model: THREE.Group): THREE.Group {
  const b = new THREE.Box3().setFromObject(model);
  const size = b.getSize(new THREE.Vector3());
  const center = b.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -b.min.y, -center.z);
  const out = group(model);
  out.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
  return out;
}

const FEATURE = { at: new THREE.Vector3(0, 0.2, 1.5), size: 2.5 };
const SHELF = { y: 2.2, rise: 1.1, z: -0.1, gap: 1.12, size: 0.86, turn: -0.45 };
const TABLE_DEPTH = 3.4;
const VIEW_DIRECTION = new THREE.Vector3(0, 0.42, 1).normalize();
const ENTER_MS = 750;
const MOVE_MS = 600;

type Pose = { at: THREE.Vector3; size: number; turn: number };
type Item = { root: THREE.Group; spin: THREE.Group; from: Pose; to: Pose; start: number; duration: number; drop: boolean };

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

export function createBuildScene(host: HTMLElement, reducedMotion: boolean): BuildScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 0.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(4, 9, 7);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = !reducedMotion;
  controls.minAzimuthAngle = -0.9;
  controls.maxAzimuthAngle = 0.9;
  controls.minPolarAngle = 0.7;
  controls.maxPolarAngle = 1.5;
  renderer.domElement.style.touchAction = "pan-y";

  const furniture = { color: 0x4a546a, rough: 0.8 };
  const table = box(1, 0.2, TABLE_DEPTH, furniture, 0, -0.2, FEATURE.at.z - 0.3);
  const wall = box(1, 1, 0.12, { color: 0x323a4c, rough: 0.9 }, 0, 0, SHELF.z - 0.5);
  const pedestal = cylinder(1.45, FEATURE.at.y, { color: COLOR.metal, rough: 0.35, metal: 0.7 }, FEATURE.at.x, 0, FEATURE.at.z, 1.45, 64);
  const planks = [0, 1, 2].map((r) => {
    const p = box(1, 0.08, 0.9, { color: 0x6b7590, rough: 0.7 }, 0, SHELF.y + r * SHELF.rise - 0.08, SHELF.z);
    scene.add(p);
    return p;
  });
  scene.add(table, wall, pedestal);

  const items = new Map<PartKind, Item>();
  for (const [kind, build] of Object.entries(MODELS) as [PartKind, () => THREE.Group][]) {
    const spin = group(normalized(build()));
    const root = group(spin);
    root.visible = false;
    scene.add(root);
    const rest = { at: new THREE.Vector3(), size: 1, turn: 0 };
    items.set(kind, { root, spin, from: rest, to: rest, start: 0, duration: 0, drop: false });
  }

  let shown: readonly PartKind[] = [];
  let swayFrom = 0;
  let columns = 6;

  const shelfPose = (i: number): Pose => {
    const row = Math.floor(i / columns);
    const col = i % columns;
    return {
      at: new THREE.Vector3((col - (columns - 1) / 2) * SHELF.gap, SHELF.y + row * SHELF.rise, SHELF.z),
      size: SHELF.size,
      turn: SHELF.turn,
    };
  };
  const featurePose = (): Pose => ({ at: FEATURE.at.clone(), size: FEATURE.size, turn: 0 });

  const pose = (item: Item, p: Pose) => {
    item.root.position.copy(p.at);
    item.root.scale.setScalar(p.size);
    item.spin.rotation.y = p.turn;
  };

  /** Frames the stand and every shelf row, so the view stays put while the shelf fills up. */
  const layout = () => {
    const rows = Math.ceil((items.size - 1) / columns);
    const width = columns * SHELF.gap;
    table.scale.x = width + 0.8;
    wall.scale.set(width + 0.8, SHELF.y + rows * SHELF.rise, 1);
    planks.forEach((p, r) => {
      p.visible = r < rows;
      p.scale.x = width + 0.3;
    });
    const bounds = new THREE.Box3(
      new THREE.Vector3(-width / 2, 0, SHELF.z - 0.5),
      new THREE.Vector3(width / 2, SHELF.y + (rows - 1) * SHELF.rise + SHELF.size, FEATURE.at.z + 1.35),
    );
    const center = bounds.getCenter(new THREE.Vector3());
    const forward = VIEW_DIRECTION.clone().negate();
    const right = forward.clone().cross(camera.up).normalize();
    const up = right.clone().cross(forward);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const tanH = tanV * camera.aspect;
    let distance = 0;
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z]) {
          const q = new THREE.Vector3(x, y, z).sub(center);
          const depth = q.dot(forward);
          distance = Math.max(distance, Math.abs(q.dot(up)) / tanV - depth, Math.abs(q.dot(right)) / tanH - depth);
        }
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(VIEW_DIRECTION, distance * 1.04);
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    const next = camera.aspect >= 1.45 ? 6 : 4;
    if (next !== columns) {
      columns = next;
      shown.slice(0, -1).forEach((kind, i) => pose(items.get(kind)!, shelfPose(i)));
    }
    layout();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const show = (parts: readonly PartKind[]) => {
    if (parts.length === shown.length && parts.every((p, i) => p === shown[i])) return;
    const stepForward = parts.length === shown.length + 1 && shown.every((p, i) => parts[i] === p);
    const now = performance.now();
    for (const [kind, item] of items) {
      const i = parts.indexOf(kind);
      item.root.visible = i >= 0;
      if (i < 0) continue;
      const to = i === parts.length - 1 ? featurePose() : shelfPose(i);
      const entering = stepForward && i === parts.length - 1;
      const leaving = stepForward && i === parts.length - 2;
      if (reducedMotion || !(entering || leaving)) {
        item.duration = 0;
        pose(item, to);
        continue;
      }
      const from: Pose = entering
        ? { at: to.at.clone().add(new THREE.Vector3(0, 1.6, 0)), size: to.size * 0.2, turn: -1.2 }
        : { at: item.root.position.clone(), size: item.root.scale.x, turn: item.spin.rotation.y };
      Object.assign(item, { from, to, start: now, duration: entering ? ENTER_MS : MOVE_MS, drop: entering });
      pose(item, from);
    }
    shown = parts;
    swayFrom = now;
  };

  let frameId = 0;
  const tick = (now: number) => {
    frameId = requestAnimationFrame(tick);
    for (const item of items.values()) {
      if (!item.root.visible || !item.duration) continue;
      const t = Math.min(1, (now - item.start) / item.duration);
      const k = easeOut(t);
      item.root.position.lerpVectors(item.from.at, item.to.at, k);
      item.root.scale.setScalar(THREE.MathUtils.lerp(item.from.size, item.to.size, item.drop ? easeBack(t) : k));
      item.spin.rotation.y = THREE.MathUtils.lerp(item.from.turn, item.to.turn, k);
      if (t === 1) item.duration = 0;
    }
    const featured = shown.length ? items.get(shown[shown.length - 1]!) : undefined;
    if (featured && !reducedMotion) {
      if (featured.duration) swayFrom = now;
      else featured.spin.rotation.y = Math.sin((now - swayFrom) / 1600) * 0.55;
    }
    controls.update();
    renderer.render(scene, camera);
  };
  frameId = requestAnimationFrame(tick);

  return {
    show,
    dispose() {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      controls.dispose();
      const owned = new Set<{ dispose(): void }>([pmrem, room]);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        owned.add(o.geometry);
        const m = o.material as THREE.Material & { map?: THREE.Texture | null };
        owned.add(m);
        if (m.map) owned.add(m.map);
      });
      for (const d of owned) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
