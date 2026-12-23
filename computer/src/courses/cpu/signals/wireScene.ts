import {
  BoxGeometry,
  BufferGeometry,
  Color,
  Group,
  Line,
  LineDashedMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type Material,
} from "three";
import { anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { CELLS, input, received, type Wire } from "./signalWire";

export type WireState = { readonly wire: Wire };
export type WireLabel = "sender" | "receiver" | "wire" | "voltage";
export type WireModel = SceneModel<WireState, WireLabel>;

/**
 * A circuit board with a copper trace from a sender chip to a receiver chip, and above the trace, the voltage along it.
 * Not to scale. x runs from the sender to the receiver, y is up from the board's top, and the board's front edge faces +z.
 */
const BOARD = { w: 19.6, d: 4.4, thick: 0.24 };
const CHIP = { x: 8, w: 2.6, h: 0.6, d: 2.2 };
const TRACE = { x0: -(CHIP.x - CHIP.w / 2), x1: CHIP.x - CHIP.w / 2, w: 0.34, h: 0.05 };
const CELL = (TRACE.x1 - TRACE.x0) / CELLS;
const GLOW = { h: 0.035, gap: 0.03 };
/** The voltage line's two heights over the trace: 0 V and the high level. */
const LEVEL = { low: 0.85, high: 1.9, thick: 0.06 };
const LED = { r: 0.36, y: CHIP.h };

const PCB = new Color("#1f5e3d");
const COPPER = new Color("#c8834a");
const CHIP_BODY = new Color("#1e293b");
const PIN = new Color("#cbd5e1");
/** An unlit LED is dark glass in either theme, so it never looks lit. */
const LED_OFF = new Color("#475569");

const cellX = (i: number) => TRACE.x0 + (i + 0.5) * CELL;

function box(w: number, h: number, d: number, material: Material, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  return m;
}

export function buildWire(palette: Palette): WireModel {
  const root = new Group();
  const standard = (color: Color, roughness = 0.6, more: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(new MeshStandardMaterial({ color, roughness }), more);

  const board = box(BOARD.w, BOARD.thick, BOARD.d, standard(PCB, 0.7), 0, -BOARD.thick / 2, 0);
  const trace = box(TRACE.x1 - TRACE.x0, TRACE.h, TRACE.w, standard(COPPER, 0.35, { metalness: 0.6 }), 0, TRACE.h / 2, 0);
  board.name = "board";
  trace.name = "trace";

  /** A cell lights while its stretch of the trace is at the high voltage. */
  const glowMaterial = standard(palette.accent, 0.4, { emissive: palette.accent.clone(), emissiveIntensity: 0.6 });
  const glows = new Group();
  glows.name = "glows";
  for (let i = 0; i < CELLS; i++) glows.add(box(CELL - GLOW.gap, GLOW.h, TRACE.w * 0.86, glowMaterial, cellX(i), TRACE.h + GLOW.h / 2, 0));

  /** The voltage line: one flat piece per cell at its level, and a riser wherever two neighbors differ. */
  const lineMaterial = standard(palette.accent, 0.5, { emissive: palette.accent.clone(), emissiveIntensity: 0.35 });
  const voltage = new Group();
  voltage.name = "voltage";
  const levels = Array.from({ length: CELLS }, (_, i) => box(CELL + LEVEL.thick, LEVEL.thick, LEVEL.thick, lineMaterial, cellX(i), LEVEL.low, 0));
  const risers = Array.from({ length: CELLS - 1 }, (_, i) => box(LEVEL.thick, LEVEL.high - LEVEL.low, LEVEL.thick, lineMaterial, TRACE.x0 + (i + 1) * CELL, (LEVEL.low + LEVEL.high) / 2, 0));
  /** The area under the line while it is high, so the step reads from any side. */
  const fillMaterial = new MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.16, depthWrite: false });
  const fills = Array.from({ length: CELLS }, (_, i) => box(CELL, LEVEL.high - LEVEL.low, 0.01, fillMaterial, cellX(i), (LEVEL.low + LEVEL.high) / 2, 0));
  voltage.add(...levels, ...risers, ...fills);
  const baseline = new Line(
    new BufferGeometry().setFromPoints([new Vector3(TRACE.x0, LEVEL.low, 0), new Vector3(TRACE.x1, LEVEL.low, 0)]),
    new LineDashedMaterial({ color: palette.line, dashSize: 0.18, gapSize: 0.22 }),
  );
  baseline.computeLineDistances();
  voltage.add(baseline);

  const pinMaterial = standard(PIN, 0.35, { metalness: 0.7 });
  const chip = (x: number, name: string) => {
    const g = new Group();
    g.position.x = x;
    const body = box(CHIP.w, CHIP.h, CHIP.d, standard(CHIP_BODY, 0.55), 0, CHIP.h / 2 + 0.04, 0);
    body.name = name;
    g.add(body);
    for (let k = 0; k < 5; k++)
      for (const side of [-1, 1]) g.add(box(0.16, 0.08, 0.3, pinMaterial, -0.9 + 0.45 * k, 0.04, side * (CHIP.d / 2 + 0.1)));
    const ledMaterial = standard(LED_OFF.clone(), 0.3);
    const led = new Mesh(new SphereGeometry(LED.r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), ledMaterial);
    led.position.y = LED.y + 0.04;
    /** The glow stands for the light the LED gives off. */
    const halo = new Mesh(new SphereGeometry(LED.r * 1.9, 24, 16), new MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.22, depthWrite: false }));
    halo.position.y = LED.y + 0.1;
    halo.name = `${name}Glow`;
    g.add(led, halo);
    root.add(g);
    return {
      group: g,
      show(on: boolean) {
        ledMaterial.color.copy(on ? palette.accent : LED_OFF);
        ledMaterial.emissive.copy(on ? palette.accent : new Color(0));
        ledMaterial.emissiveIntensity = on ? 0.9 : 0;
        halo.visible = on;
      },
    };
  };
  const sender = chip(-CHIP.x, "sender");
  const receiver = chip(CHIP.x, "receiver");

  root.add(board, trace, glows, voltage);

  const anchors = {
    sender: anchor(sender.group, 0, 0, CHIP.d / 2 + 0.25, "below"),
    receiver: anchor(receiver.group, 0, 0, CHIP.d / 2 + 0.25, "below"),
    wire: anchor(root, 0, 0, TRACE.w / 2 + 0.1, "below"),
    voltage: anchor(voltage, TRACE.x0, LEVEL.high + 0.12, 0, "above"),
  };

  return {
    root,
    anchors,
    update({ wire }) {
      wire.cells.forEach((on, i) => {
        glows.children[i]!.visible = on;
        levels[i]!.position.y = on ? LEVEL.high : LEVEL.low;
        fills[i]!.visible = on;
      });
      risers.forEach((r, i) => (r.visible = wire.cells[i] !== wire.cells[i + 1]));
      sender.show(input(wire));
      receiver.show(received(wire));
      return false;
    },
  };
}
