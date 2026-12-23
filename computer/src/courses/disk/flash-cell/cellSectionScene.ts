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
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  type BufferGeometry,
  type Material,
} from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { TRAPPED, type CellEvent, type Level } from "./cell";

/** `seq` counts button presses, so the same event twice in a row plays twice. */
export type CellSectionState = { readonly level: Level; readonly event: CellEvent | null; readonly seq: number };
export type CellSectionLabel = "gateBias" | "bodyBias" | "source" | "drain" | "body" | "controlGate" | "insulator" | "tunnelOxide" | "floatingGate";
export type CellSectionModel = SceneModel<CellSectionState, CellSectionLabel>;

export type Mode = "idle" | "program" | "erase" | "read" | "off";

export const modeOf = (event: CellEvent | null): Mode => {
  switch (event?.kind) {
    case "tunnel-in":
      return "program";
    case "tunnel-out":
      return "erase";
    case "read":
      return "read";
    case "kept":
      return "off";
    default:
      return "idle";
  }
};

/** How far the control gate lights up for each operation: full for programming, a little for reading. */
const GATE_ON: Record<Mode, number> = { idle: 0, program: 1, erase: 0, read: 0.45, off: 0 };

/**
 * A flash cell cut through its middle. Not to scale: the tunnel oxide is drawn far thicker than its real few nanometers.
 * x runs from source to drain, y is up from the silicon's top surface, and the cut face looks toward +z.
 */
const DEPTH = 2.4;
const FRONT = DEPTH / 2;
const BODY = { half: 5.75, bottom: -3.75 };
const WELL = { inner: 2.25, outer: 5.5, bottom: -1.4, round: 0.35 };
const CHANNEL = { half: WELL.inner, thick: 0.22 };
const TUNNEL = { half: 2.5, top: 0.3 };
const FLOAT = { half: 2.25, bottom: TUNNEL.top, top: 1.15 };
const INSULATOR = { half: TUNNEL.half, top: 1.6 };
const GATE = { half: 2.25, top: 2.5 };
const TERMINAL = { gate: GATE.top + 0.5, body: BODY.bottom - 0.5, ball: 0.1 };
const ELECTRON_R = 0.15;
const FLOW_R = 0.1;

/** The trapped electrons sit in a row in the floating gate. They come from, and go back to, the channel below. */
const SLOTS = Array.from({ length: TRAPPED.programmed }, (_, k) => -1.625 + 0.65 * k);
const IN_GATE_Y = (FLOAT.bottom + FLOAT.top) / 2;
const CHANNEL_Y = -0.15;
const OUT_PATH = [IN_GATE_Y, -0.65, -2.5] as const;

/** Seconds per electron and the delay between one electron and the next. */
const TUNNEL_IN = { duration: 1.3, stagger: 0.14, wait: 0.35 };
const TUNNEL_OUT = { duration: 1.3, stagger: 0.12 };
const FLOW = { count: 8, from: -4.5, to: 4.5, lapS: 2.4 };
const EASE_PER_S = 6;
/** How much of its color the cell keeps while the power is off. */
const POWER_OFF_LIGHT = 0.45;

const GATE_OFF = new Color("#64748b");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const easeIn = (u: number) => u * u;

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

/** The insulator over the tunnel oxide, wrapped around the floating gate's sides and top. */
function insulatorShape(): Shape {
  const { half, top } = INSULATOR;
  return new Shape()
    .moveTo(-half, FLOAT.bottom)
    .lineTo(-FLOAT.half, FLOAT.bottom)
    .lineTo(-FLOAT.half, FLOAT.top)
    .lineTo(FLOAT.half, FLOAT.top)
    .lineTo(FLOAT.half, FLOAT.bottom)
    .lineTo(half, FLOAT.bottom)
    .lineTo(half, top)
    .lineTo(-half, top)
    .closePath();
}

/** A slab of the cut, `DEPTH` deep and centered on z = 0. */
function slab(shape: Shape): BufferGeometry {
  return new ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -FRONT);
}

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

export function buildCellSection(palette: Palette): CellSectionModel {
  const root = new Group();
  /** Every color in the scene, as built. Each frame repaints them, darker while the power is off. */
  const paints: { set: (light: number) => void }[] = [];
  const standard = (color: Color, roughness = 0.7, more: Partial<MeshStandardMaterial> = {}) => {
    const m = Object.assign(new MeshStandardMaterial({ color, roughness }), more);
    const base = color.clone();
    paints.push({ set: (light) => m.color.copy(base).multiplyScalar(light) });
    return m;
  };
  /** A solid with its edges drawn as lines, so its shape reads on a background of about the same brightness. */
  const outlined = (geometry: BufferGeometry, material: Material, edge: Color) => {
    const m = mesh(geometry, material);
    const line = new LineBasicMaterial({ color: edge, transparent: true, opacity: 0.6 });
    paints.push({ set: (light) => line.color.copy(edge).multiplyScalar(light) });
    m.add(new LineSegments(new EdgesGeometry(geometry, 30), line));
    return m;
  };

  const bodyBase = palette.panel2.clone().lerp(palette.warn, 0.3);
  const bodyMaterial = new MeshStandardMaterial({ color: bodyBase.clone(), roughness: 0.85 });
  const body = outlined(slab(bodyShape()), bodyMaterial, palette.warn);
  const wellMaterial = standard(palette.panel2.clone().lerp(palette.electron, 0.3));
  const source = outlined(slab(wellShape(-WELL.outer, -WELL.inner)), wellMaterial, palette.electron);
  const drain = outlined(slab(wellShape(WELL.inner, WELL.outer)), wellMaterial, palette.electron);

  /** Drawn over the body's cut face, so it may share that plane. */
  const channelMaterial = new MeshStandardMaterial({
    color: palette.electron.clone(),
    roughness: 0.5,
    emissive: palette.electron.clone(),
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const channel = mesh(new BoxGeometry(2 * CHANNEL.half, CHANNEL.thick, DEPTH + 0.004), channelMaterial, 0, -CHANNEL.thick / 2, 0);

  const oxideMaterial = standard(palette.oxide, 0.3);
  const tunnelOxide = mesh(new BoxGeometry(2 * TUNNEL.half, TUNNEL.top, DEPTH), oxideMaterial, 0, TUNNEL.top / 2, 0);
  const insulator = mesh(slab(insulatorShape()), oxideMaterial);
  const floatingGate = outlined(
    new BoxGeometry(2 * FLOAT.half, FLOAT.top - FLOAT.bottom, DEPTH).translate(0, (FLOAT.top + FLOAT.bottom) / 2, 0),
    standard(palette.panel2.clone().lerp(palette.accent2, 0.4), 0.5),
    palette.accent2,
  );

  const gateMaterial = new MeshStandardMaterial({ color: GATE_OFF.clone(), roughness: 0.45, metalness: 0.3 });
  const controlGate = mesh(new BoxGeometry(2 * GATE.half, GATE.top - INSULATOR.top, DEPTH), gateMaterial, 0, (GATE.top + INSULATOR.top) / 2, 0);

  const gateLeadMaterial = new MeshStandardMaterial({ color: palette.muted.clone(), roughness: 0.4, metalness: 0.5 });
  const bodyLeadMaterial = new MeshStandardMaterial({ color: palette.muted.clone(), roughness: 0.4, metalness: 0.5 });
  const lead = (from: number, to: number, z: number, material: Material) => {
    const g = new Group();
    g.add(mesh(new CylinderGeometry(0.035, 0.035, Math.abs(to - from), 12), material, 0, (from + to) / 2, z));
    g.add(mesh(new SphereGeometry(TERMINAL.ball, 16, 12), material, 0, to, z));
    return g;
  };
  const gateLead = lead(GATE.top, TERMINAL.gate, 0, gateLeadMaterial);
  /** On the cut face, so the body above never hides it. */
  const bodyLead = lead(BODY.bottom, TERMINAL.body, FRONT - 0.1, bodyLeadMaterial);

  const electronMaterial = new MeshStandardMaterial({ color: palette.electron.clone(), roughness: 0.4, emissive: palette.electron.clone(), emissiveIntensity: 0.35 });
  const trapped = new Group();
  const electrons = SLOTS.map((x) => {
    const e = mesh(new SphereGeometry(ELECTRON_R, 16, 12), electronMaterial, x, IN_GATE_Y, FRONT);
    trapped.add(e);
    return e;
  });
  const current = new Group();
  const flowGeometry = new SphereGeometry(FLOW_R, 12, 8);
  const flowing = Array.from({ length: FLOW.count }, () => mesh(flowGeometry, electronMaterial, 0, CHANNEL_Y, FRONT));
  current.add(...flowing);

  const named = { body, source, drain, channel, tunnelOxide, insulator, floatingGate, controlGate, gateLead, bodyLead, trapped, current };
  for (const [name, o] of Object.entries(named)) o.name = name;
  root.add(...Object.values(named));

  const anchors: Record<CellSectionLabel, Anchor> = {
    gateBias: anchor(root, 0.12, TERMINAL.gate, 0, "right"),
    bodyBias: anchor(root, 0.12, TERMINAL.body, FRONT - 0.1, "right"),
    source: anchor(root, -(WELL.outer + WELL.inner) / 2, -0.8, FRONT),
    drain: anchor(root, (WELL.outer + WELL.inner) / 2, -0.8, FRONT),
    body: anchor(root, 0, -2.75, FRONT),
    controlGate: anchor(root, GATE.half, (GATE.top + INSULATOR.top) / 2, FRONT, "right"),
    insulator: anchor(root, INSULATOR.half, (FLOAT.top + INSULATOR.top) / 2, FRONT, "right"),
    tunnelOxide: anchor(root, TUNNEL.half, TUNNEL.top / 2, FRONT, "right"),
    floatingGate: anchor(root, -INSULATOR.half, IN_GATE_Y, FRONT, "left"),
  };

  let seen = -1;
  let started = 0;
  let gateOn = 0;
  let channelOn = 0;
  let erasing = 0;
  let light = 1;
  let lap = 0;

  return {
    root,
    anchors,
    update({ level, event, seq }, { t, dt, still }) {
      const mode = modeOf(event);
      /** A new press starts its animation now, unless the scene was just built or the student asked for no motion. */
      if (seq !== seen) {
        seen = seq;
        started = still || dt === 0 ? -Infinity : t;
      }
      if (still) started = -Infinity;
      const elapsed = t - started;
      const ease = (value: number, target: number) => approach(value, target, dt, still, EASE_PER_S);
      const conducts = event?.kind === "read" && event.conducts;

      const target = {
        gateOn: GATE_ON[mode],
        channelOn: conducts ? 0.75 : mode === "program" ? 0.35 : 0,
        erasing: mode === "erase" ? 1 : 0,
        light: mode === "off" ? POWER_OFF_LIGHT : 1,
      };
      gateOn = ease(gateOn, target.gateOn);
      channelOn = ease(channelOn, target.channelOn);
      erasing = ease(erasing, target.erasing);
      light = ease(light, target.light);

      for (const p of paints) p.set(light);
      bodyMaterial.color.copy(bodyBase).lerp(palette.warn, 0.45 * erasing).multiplyScalar(light);
      gateMaterial.color.copy(GATE_OFF).lerp(palette.accent, gateOn * 0.85).multiplyScalar(light);
      gateLeadMaterial.color.copy(gateOn > 0 ? palette.accent : palette.muted).multiplyScalar(light);
      bodyLeadMaterial.color.copy(erasing > 0 ? palette.warn : palette.muted).multiplyScalar(light);
      electronMaterial.color.copy(palette.electron).multiplyScalar(light);
      electronMaterial.emissiveIntensity = 0.35 * light;
      channel.visible = channelOn > 0;
      channelMaterial.opacity = channelOn;
      channelMaterial.emissiveIntensity = 0.6 * channelOn;

      let busy = false;
      electrons.forEach((e, k) => {
        if (mode === "program") {
          const u = clamp01((elapsed - k * TUNNEL_IN.stagger) / TUNNEL_IN.duration);
          const rise = clamp01((u - TUNNEL_IN.wait) / (1 - TUNNEL_IN.wait));
          e.position.y = CHANNEL_Y + (IN_GATE_Y - CHANNEL_Y) * easeInOut(rise);
          e.scale.setScalar(Math.max(clamp01(u / TUNNEL_IN.wait), 1e-4));
          e.visible = u > 0;
          busy ||= u < 1;
        } else if (mode === "erase") {
          const u = clamp01((elapsed - k * TUNNEL_OUT.stagger) / TUNNEL_OUT.duration);
          const v = easeIn(u) * 2;
          const [a, b, c] = OUT_PATH;
          e.position.y = v < 1 ? a + (b - a) * v : b + (c - b) * (v - 1);
          e.scale.setScalar(Math.max(1 - clamp01(v - 1), 1e-4));
          e.visible = u < 1;
          busy ||= u < 1;
        } else {
          e.position.y = IN_GATE_Y;
          e.scale.setScalar(1);
          e.visible = level === "programmed";
        }
      });

      current.visible = conducts;
      if (conducts && !still) lap += dt / FLOW.lapS;
      flowing.forEach((o, i) => {
        const u = (((lap + i / FLOW.count) % 1) + 1) % 1;
        o.position.x = FLOW.from + (FLOW.to - FLOW.from) * u;
      });

      const settling = gateOn !== target.gateOn || channelOn !== target.channelOn || erasing !== target.erasing || light !== target.light;
      return !still && (busy || conducts || settling);
    },
  };
}
