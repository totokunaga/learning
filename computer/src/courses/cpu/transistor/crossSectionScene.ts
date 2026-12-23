import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { anchor, approach, type Anchor, type Clock, type Palette, type SceneModel } from "../../../components/sceneModel";
import { V_TH, channelOf, clamp01 } from "./gateCharge";

export type CrossSectionState = { readonly volts: number };
export type TransistorLabel = "body" | "source" | "drain" | "channel" | "oxide";
export type CrossSectionLabel = TransistorLabel | "nmos" | "gate" | "battery" | "bulb" | "minus" | "plus";
export type CrossSectionPick = "gate";
export type CrossSectionModel = SceneModel<CrossSectionState, CrossSectionLabel, CrossSectionPick>;

/**
 * An nMOS transistor cut through its middle, with a battery and a bulb wired from source to drain.
 * Not to scale. x runs from source to drain, y is up from the silicon's top surface, and the cut face looks toward +z.
 */
const DEPTH = 2.4;
export const FRONT = DEPTH / 2;
const BODY = { half: 5.8, bottom: -3.6 };
const WELL = { inner: 1.76, outer: 5.2, bottom: -1.28, round: 0.32 };
const CHANNEL = { half: WELL.inner, thick: 0.22 };
const OXIDE = { half: WELL.inner, top: 0.24 };
export const GATE = { half: 1.48, top: 0.84 };
const TERMINAL = { top: 1.36, ball: 1.44 };
const WIRE = { x: 3.4, y: 2.48, r: 0.045 };
const BATTERY = { x: -1.76, half: 0.36, r: 0.2 };
const BULB = { x: 1.8, r: 0.3 };
const ELECTRON_R = 0.09;
const PLUS_SLOTS = 6;
/** How far the gate's field pushes holes down, at the threshold voltage and above. */
const HOLE_PUSH = 1;
const EASE_PER_S = 6;
/** Laps of the circuit per second at full current. */
const FLOW_PER_S = 0.16;

/** Holes in the p-type body, on the cut face. The ones under the gate get pushed down. */
const HOLES: readonly (readonly [number, number])[] = [
  [-5.2, -1.88],
  [-4.2, -2.68],
  [-2.68, -2.2],
  [-1.36, -0.92],
  [-0.4, -1.4],
  [0.72, -0.96],
  [1.48, -1.64],
  [2.76, -2.24],
  [4.0, -2.64],
  [5.08, -1.64],
  [0.16, -2.68],
  [-2.4, -2.76],
];
const underGate = ([x, y]: readonly [number, number]) => Math.abs(x) < GATE.half + 0.2 && y > -1.84;

/** Free electrons in the source. The drain holds the same pattern, shifted right. */
const SOURCE_ELECTRONS: readonly (readonly [number, number])[] = [
  [-4.72, -0.28],
  [-4.16, -0.68],
  [-3.6, -0.96],
  [-2.88, -0.28],
  [-2.32, -0.76],
  [-4.4, -1.04],
  [-2.6, -1.04],
];
const DRAIN_SHIFT = 7;

/** The few free electrons in the body that the gate pulls up under the oxide, one by one as the voltage rises to the threshold. */
const GATHERED = Array.from({ length: 7 }, (_, i) => ({ x: -1.4 + 0.46 * i, deep: -1.28 - 0.02 * ((29 * i) % 66) }));
const GATHER_TOP = -0.12;

/** The path electrons take once the channel conducts: source, channel, drain, up the wire, through the bulb and the battery, and back down. */
const LOOP = [
  new Vector3(-WIRE.x, -0.36, FRONT),
  new Vector3(-WELL.inner, -0.11, FRONT),
  new Vector3(WELL.inner, -0.11, FRONT),
  new Vector3(WIRE.x, -0.36, FRONT),
  new Vector3(WIRE.x, 0, 0),
  new Vector3(WIRE.x, WIRE.y, 0),
  new Vector3(-WIRE.x, WIRE.y, 0),
  new Vector3(-WIRE.x, 0, 0),
];
const LOOP_SEGMENTS = LOOP.map((a, i) => {
  const b = LOOP[(i + 1) % LOOP.length]!;
  return { a, b, length: a.distanceTo(b) };
});
const LOOP_LENGTH = LOOP_SEGMENTS.reduce((sum, s) => sum + s.length, 0);
const FLOW_COUNT = 18;

/** The point a fraction `u` of the way around the loop. */
function onLoop(u: number, out: Vector3): Vector3 {
  let d = (((u % 1) + 1) % 1) * LOOP_LENGTH;
  for (const { a, b, length } of LOOP_SEGMENTS) {
    if (d <= length) return out.lerpVectors(a, b, d / length);
    d -= length;
  }
  return out.copy(LOOP[0]!);
}

const GATE_OFF = new Color("#64748b");
const GLASS = new Color("#e2e8f0");
const LIGHT = new Color("#fde047");

function bodyShape(): Shape {
  const { inner, outer, bottom: b, round: r } = WELL;
  return new Shape()
    .moveTo(-BODY.half, BODY.bottom)
    .lineTo(BODY.half, BODY.bottom)
    .lineTo(BODY.half, 0)
    .lineTo(outer, 0)
    .lineTo(outer, b + r)
    .quadraticCurveTo(outer, b, outer - r, b)
    .lineTo(inner + r, b)
    .quadraticCurveTo(inner, b, inner, b + r)
    .lineTo(inner, 0)
    .lineTo(-inner, 0)
    .lineTo(-inner, b + r)
    .quadraticCurveTo(-inner, b, -inner - r, b)
    .lineTo(-outer + r, b)
    .quadraticCurveTo(-outer, b, -outer, b + r)
    .lineTo(-outer, 0)
    .closePath();
}

function wellShape(left: number, right: number): Shape {
  const { bottom: b, round: r } = WELL;
  return new Shape()
    .moveTo(left, 0)
    .lineTo(left, b + r)
    .quadraticCurveTo(left, b, left + r, b)
    .lineTo(right - r, b)
    .quadraticCurveTo(right, b, right, b + r)
    .lineTo(right, 0)
    .closePath();
}

/** A slab of the cut, `DEPTH` deep and centered on z = 0. */
function slab(shape: Shape): BufferGeometry {
  return new ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -FRONT);
}

export const standard = (color: Color, roughness = 0.7, more: Partial<MeshStandardMaterial> = {}) =>
  Object.assign(new MeshStandardMaterial({ color, roughness }), more);

export function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

/** A solid with its edges drawn as lines, so its shape reads on a background of about the same brightness. */
function outlined(geometry: BufferGeometry, material: Material, edge: Color): Mesh {
  const m = mesh(geometry, material);
  m.add(new LineSegments(new EdgesGeometry(geometry, 30), new LineBasicMaterial({ color: edge, transparent: true, opacity: 0.6 })));
  return m;
}

/** A wire segment from `a` to `b`, along the x or the y axis. */
export function rod(a: Vector3, b: Vector3, r: number, material: Material): Mesh {
  const m = mesh(new CylinderGeometry(r, r, a.distanceTo(b), 12), material);
  m.position.lerpVectors(a, b, 0.5);
  if (a.y === b.y) m.rotation.z = Math.PI / 2;
  return m;
}

/**
 * The transistor alone: its silicon, source, drain, oxide and gate, with the holes and free electrons inside.
 * Both MOSFET stages draw it and wire their own circuit to it. Names its parts for tests and anchors their labels.
 */
export function buildTransistor(palette: Palette) {
  const root = new Group();

  /** Tinted like the 2D lessons: p-type in the hole color, n-type in the electron color, each outlined in its own color. */
  const body = outlined(slab(bodyShape()), standard(palette.panel2.clone().lerp(palette.warn, 0.3), 0.85), palette.warn);
  const wellMaterial = standard(palette.panel2.clone().lerp(palette.electron, 0.3));
  const source = outlined(slab(wellShape(-WELL.outer, -WELL.inner)), wellMaterial, palette.electron);
  const drain = outlined(slab(wellShape(WELL.inner, WELL.outer)), wellMaterial, palette.electron);

  /** Drawn over the body's cut face, so it may share that plane. */
  const channelMaterial = standard(palette.electron, 0.5, {
    emissive: palette.electron.clone(),
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const channel = mesh(new BoxGeometry(2 * CHANNEL.half, CHANNEL.thick, DEPTH + 0.004), channelMaterial, 0, -CHANNEL.thick / 2, 0);

  const oxide = mesh(new BoxGeometry(2 * OXIDE.half, OXIDE.top, DEPTH), standard(palette.oxide, 0.3), 0, OXIDE.top / 2, 0);

  const gateMaterial = standard(GATE_OFF.clone(), 0.45, { metalness: 0.3 });
  const gate = new Group();
  gate.add(mesh(new BoxGeometry(2 * GATE.half, GATE.top - OXIDE.top, DEPTH), gateMaterial, 0, (GATE.top + OXIDE.top) / 2, 0));
  const glyphMaterial = standard(palette.onAccent, 0.6);
  const bar = new BoxGeometry(0.22, 0.055, 0.02);
  const pluses = Array.from({ length: PLUS_SLOTS }, (_, k) => {
    const plus = new Group();
    plus.add(mesh(bar, glyphMaterial));
    plus.add(mesh(bar, glyphMaterial).rotateZ(Math.PI / 2));
    plus.position.set(-1.16 + 0.46 * k, (GATE.top + OXIDE.top) / 2, FRONT + 0.011);
    gate.add(plus);
    return plus;
  });

  const electron = new SphereGeometry(ELECTRON_R, 14, 10);
  const electronMaterial = standard(palette.electron, 0.4, { emissive: palette.electron.clone(), emissiveIntensity: 0.35 });
  const free = [...SOURCE_ELECTRONS, ...SOURCE_ELECTRONS.map(([x, y]) => [x + DRAIN_SHIFT, y] as const)].map(([x, y], i) => ({
    mesh: mesh(electron, electronMaterial, x, y, FRONT),
    x,
    y,
    period: 1.4 + 0.2 * (i % 4),
    phase: i * 1.7,
  }));
  const gathered = GATHERED.map((g) => ({ ...g, mesh: mesh(electron, electronMaterial, g.x, g.deep, FRONT) }));

  const holeMaterial = standard(palette.warn, 0.5, { emissive: palette.warn.clone(), emissiveIntensity: 0.25 });
  const ring = new TorusGeometry(0.1, 0.03, 8, 20);
  const holes = HOLES.map(([x, y]) => ({ mesh: mesh(ring, holeMaterial, x, y, FRONT), y, pushed: underGate([x, y]) }));

  const named = { body, source, drain, channel, oxide, gate };
  for (const [name, o] of Object.entries(named)) o.name = name;
  root.add(body, source, drain, channel, oxide, gate);
  for (const o of [...free, ...gathered, ...holes]) root.add(o.mesh);

  const anchors: Record<TransistorLabel, Anchor> = {
    body: anchor(root, 0, -3.22, FRONT),
    source: anchor(root, -(WELL.outer + WELL.inner) / 2, -1.62, FRONT),
    drain: anchor(root, (WELL.outer + WELL.inner) / 2, -1.62, FRONT),
    /** On the channel itself, so the label comes and goes with it. */
    channel: anchor(channel, 0, -0.44, FRONT),
    oxide: anchor(root, OXIDE.half, OXIDE.top / 2, FRONT, "right"),
  };

  return {
    root,
    gate,
    anchors,
    /** Poses the transistor for `volts` on its gate. Its free electrons always jiggle, unless the student asked for reduced motion. */
    update(volts: number, { t, dt, still }: Clock) {
      const v = clamp01(volts);
      const on = channelOf(v);
      const gather = clamp01(v / V_TH);
      const ease = (value: number, target: number) => approach(value, target, dt, still, EASE_PER_S);

      channel.visible = on > 0;
      channelMaterial.opacity = 0.35 + 0.65 * on;
      channelMaterial.emissiveIntensity = 0.6 * on;

      gateMaterial.color.lerpColors(GATE_OFF, palette.accent, v * 0.85);
      const shown = Math.round(v * PLUS_SLOTS);
      pluses.forEach((plus, k) => {
        const s = ease(plus.scale.x, k < shown ? 1 : 0);
        plus.scale.setScalar(Math.max(s, 1e-4));
        plus.visible = s > 0;
      });

      for (const h of holes) h.mesh.position.y = ease(h.mesh.position.y, h.pushed ? h.y - HOLE_PUSH * gather : h.y);
      gathered.forEach((g, i) => {
        g.mesh.visible = gather > 0;
        g.mesh.position.y = ease(g.mesh.position.y, gather >= (i + 1) / (GATHERED.length + 1) ? GATHER_TOP : g.deep);
      });

      for (const f of free) {
        const w = still ? 0 : (2 * Math.PI * t) / f.period + f.phase;
        f.mesh.position.set(f.x + 0.05 * Math.sin(w), f.y + 0.04 * Math.sin(1.3 * w + 1), FRONT);
      }
      return !still;
    },
  };
}

export function buildCrossSection(palette: Palette): CrossSectionModel {
  const transistor = buildTransistor(palette);
  const { root, gate } = transistor;

  const terminalMaterial = standard(palette.muted.clone(), 0.4, { metalness: 0.5 });
  const terminal = new Group();
  terminal.add(rod(new Vector3(0, GATE.top, 0), new Vector3(0, TERMINAL.top, 0), 0.035, terminalMaterial));
  terminal.add(mesh(new SphereGeometry(0.1, 16, 12), terminalMaterial, 0, TERMINAL.ball, 0));

  const wireMaterial = standard(palette.muted, 0.5, { metalness: 0.4 });
  const corners = [new Vector3(-WIRE.x, 0, 0), new Vector3(-WIRE.x, WIRE.y, 0), new Vector3(WIRE.x, WIRE.y, 0), new Vector3(WIRE.x, 0, 0)];
  const wires = new Group();
  for (let i = 0; i < 3; i++) wires.add(rod(corners[i]!, corners[i + 1]!, WIRE.r, wireMaterial));
  const joint = new SphereGeometry(WIRE.r, 12, 8);
  for (const c of corners.slice(1, 3)) wires.add(mesh(joint, wireMaterial, c.x, c.y, c.z));
  const contact = new CylinderGeometry(0.14, 0.14, 0.16, 16);
  for (const x of [-WIRE.x, WIRE.x]) wires.add(mesh(contact, wireMaterial, x, 0.08, 0));

  const battery = new Group();
  battery.add(rod(new Vector3(BATTERY.x - BATTERY.half, WIRE.y, 0), new Vector3(BATTERY.x + BATTERY.half, WIRE.y, 0), BATTERY.r, standard(palette.off, 0.5)));
  battery.add(
    rod(
      new Vector3(BATTERY.x + BATTERY.half, WIRE.y, 0),
      new Vector3(BATTERY.x + BATTERY.half + 0.08, WIRE.y, 0),
      0.08,
      standard(palette.muted, 0.4, { metalness: 0.5 }),
    ),
  );

  const bulbMaterial = standard(GLASS, 0.2, { emissive: LIGHT.clone() });
  const bulb = mesh(new SphereGeometry(BULB.r, 24, 16), bulbMaterial, BULB.x, WIRE.y, 0);
  /** The glow stands for how bright the bulb is, so it may fade. */
  const haloMaterial = new MeshBasicMaterial({ color: LIGHT, transparent: true, depthWrite: false });
  const halo = mesh(new SphereGeometry(BULB.r * 1.6, 24, 16), haloMaterial, BULB.x, WIRE.y, 0);

  const electron = new SphereGeometry(ELECTRON_R, 14, 10);
  const flowMaterial = standard(palette.electron, 0.4, { emissive: palette.electron.clone(), emissiveIntensity: 0.5, transparent: true });
  const flow = new Group();
  const flowing = Array.from({ length: FLOW_COUNT }, () => mesh(electron, flowMaterial));
  flow.add(...flowing);

  const named = { battery, bulb, current: flow };
  for (const [name, o] of Object.entries(named)) o.name = name;
  root.add(terminal, wires, battery, bulb, halo, flow);

  const anchors: Record<CrossSectionLabel, Anchor> = {
    ...transistor.anchors,
    nmos: anchor(root, -4.6, 0.05, FRONT, "above"),
    gate: anchor(root, 0.1, TERMINAL.ball, 0, "right"),
    battery: anchor(root, BATTERY.x, WIRE.y - BATTERY.r, 0, "below"),
    bulb: anchor(root, BULB.x, WIRE.y + BULB.r, 0, "above"),
    minus: anchor(root, BATTERY.x - BATTERY.half, WIRE.y + BATTERY.r, 0, "above"),
    plus: anchor(root, BATTERY.x + BATTERY.half, WIRE.y + BATTERY.r, 0, "above"),
  };

  let lap = 0;
  const at = new Vector3();

  return {
    root,
    anchors,
    update({ volts }, clock) {
      const moving = transistor.update(volts, clock);
      const v = clamp01(volts);
      const on = channelOf(v);
      terminalMaterial.color.copy(v > 0 ? palette.accent : palette.muted);

      if (!clock.still) lap += clock.dt * FLOW_PER_S * on;
      flow.visible = on > 0;
      flowMaterial.opacity = 0.4 + 0.6 * on;
      flowing.forEach((o, i) => o.position.copy(onLoop(lap + i / FLOW_COUNT, at)));

      bulbMaterial.emissiveIntensity = 1.2 * on;
      halo.visible = on > 0;
      haloMaterial.opacity = 0.3 * on;
      return moving;
    },
    pick(hit) {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (o === gate) return "gate";
      return null;
    },
  };
}
