import { BoxGeometry, Color, Group, SphereGeometry, Vector3 } from "three";
import { anchor, approach, type Anchor, type Palette, type SceneModel, type View } from "../../../components/sceneModel";
import { FRONT, GATE, buildTransistor, mesh, rod, standard, type TransistorLabel } from "./crossSectionScene";
import { currentInto, type Rail } from "./gateCharge";

export type GateDriverState = { readonly volts: number; readonly rail: Rail };
export type GateDriverLabel = TransistorLabel | "gate" | "plug" | "wire" | "lever" | "supply" | "ground";
export type GateDriverModel = SceneModel<GateDriverState, GateDriverLabel>;

export const GATE_DRIVER_VIEW: View = { azimuth: 22, elevation: 14, orbit: { azimuth: 40, elevation: [0, 60] } };

/**
 * The transistor from the cross-section stage, with its gate wired up through a tungsten plug and a copper wire
 * to a switch. Other transistors flip the switch between the power line and ground. Not to scale.
 */
const PLUG = { half: 0.12, top: 2.1 };
const WIRE = { h: 0.24, depth: 0.3 };
const PIVOT = new Vector3(-2.6, PLUG.top + WIRE.h / 2, 0);
const LEVER = { length: 1.56, r: 0.05, angle: (45 * Math.PI) / 180 };
const RAIL = { left: -5.8, right: -3.5, h: 0.14, depth: 0.5, gap: 0.08 };
/** Where the lever's tip touches each line. */
const TIP: Record<Rail, Vector3> = {
  supply: PIVOT.clone().add(new Vector3(-Math.cos(LEVER.angle), Math.sin(LEVER.angle), 0).multiplyScalar(LEVER.length)),
  ground: PIVOT.clone().add(new Vector3(-Math.cos(LEVER.angle), -Math.sin(LEVER.angle), 0).multiplyScalar(LEVER.length)),
};
const RAIL_Y: Record<Rail, number> = { supply: TIP.supply.y + RAIL.gap + RAIL.h / 2, ground: TIP.ground.y - RAIL.gap - RAIL.h / 2 };
/** Electrons ride on the front of the plug and the wire, from the gate up to the switch. */
const SURFACE = WIRE.depth / 2 + 0.04;
const PATH = [new Vector3(0, GATE.top, SURFACE), new Vector3(0, PIVOT.y, SURFACE), new Vector3(PIVOT.x, PIVOT.y, SURFACE)];
const PATH_LENGTH = PATH[0]!.distanceTo(PATH[1]!) + PATH[1]!.distanceTo(PATH[2]!);
const DOTS = 10;
/** Trips along the path per second at full current, as in the 2D stage. */
const FLOW_PER_S = 0.9;
const COPPER = new Color("#c2773a");
const TUNGSTEN = new Color("#8b95a5");

function along(u: number, out: Vector3): Vector3 {
  const d = (((u % 1) + 1) % 1) * PATH_LENGTH;
  const first = PATH[0]!.distanceTo(PATH[1]!);
  return d <= first ? out.lerpVectors(PATH[0]!, PATH[1]!, d / first) : out.lerpVectors(PATH[1]!, PATH[2]!, (d - first) / (PATH_LENGTH - first));
}

export function buildGateDriver(palette: Palette): GateDriverModel {
  const transistor = buildTransistor(palette);
  const { root } = transistor;

  const plugTall = PLUG.top - GATE.top;
  const plug = mesh(new BoxGeometry(2 * PLUG.half, plugTall, 2 * PLUG.half), standard(TUNGSTEN, 0.4, { metalness: 0.5 }), 0, GATE.top + plugTall / 2, 0);
  const wireRun = -PIVOT.x + PLUG.half;
  const wire = mesh(new BoxGeometry(wireRun, WIRE.h, WIRE.depth), standard(COPPER, 0.35, { metalness: 0.45 }), PIVOT.x + wireRun / 2, PIVOT.y, 0);

  const railMaterial: Record<Rail, ReturnType<typeof standard>> = {
    supply: standard(palette.accent, 0.4, { metalness: 0.3 }),
    ground: standard(palette.muted, 0.5, { metalness: 0.3 }),
  };
  const rails = (Object.keys(RAIL_Y) as Rail[]).map((r) => {
    const g = new Group();
    g.name = r;
    g.add(mesh(new BoxGeometry(RAIL.right - RAIL.left, RAIL.h, RAIL.depth), railMaterial[r], (RAIL.left + RAIL.right) / 2, RAIL_Y[r], 0));
    g.add(mesh(new BoxGeometry(0.1, RAIL.gap, 0.1), railMaterial[r], TIP[r].x, (TIP[r].y + RAIL_Y[r]) / 2, 0));
    return g;
  });

  const leverMaterial = standard(palette.text, 0.5);
  const lever = new Group();
  lever.name = "lever";
  lever.position.copy(PIVOT);
  lever.add(rod(new Vector3(0, 0, 0), new Vector3(-LEVER.length, 0, 0), LEVER.r, leverMaterial));
  const pivot = mesh(new SphereGeometry(0.12, 16, 12), leverMaterial, PIVOT.x, PIVOT.y, PIVOT.z);

  const dotMaterial = standard(palette.electron, 0.4, { emissive: palette.electron.clone(), emissiveIntensity: 0.5, transparent: true });
  const dot = new SphereGeometry(0.09, 14, 10);
  const current = new Group();
  current.name = "current";
  const dots = Array.from({ length: DOTS }, () => mesh(dot, dotMaterial));
  current.add(...dots);

  plug.name = "plug";
  wire.name = "wire";
  root.add(plug, wire, ...rails, lever, pivot, current);

  const anchors: Record<GateDriverLabel, Anchor> = {
    ...transistor.anchors,
    gate: anchor(root, -GATE.half, (GATE.top + 0.24) / 2, FRONT, "left"),
    plug: anchor(plug, PLUG.half, 0, 0, "right"),
    wire: anchor(wire, 0.4, WIRE.h / 2, 0, "above"),
    lever: anchor(root, PIVOT.x - 0.5, PIVOT.y, 0, "left"),
    supply: anchor(root, (RAIL.left + RAIL.right) / 2, RAIL_Y.supply + RAIL.h / 2, 0, "above"),
    /** Above its line, because the gate's label sits just below it on narrow screens. */
    ground: anchor(root, (RAIL.left + RAIL.right) / 2, RAIL_Y.ground + RAIL.h / 2, 0, "above"),
  };

  let lap = 0;
  const at = new Vector3();

  return {
    root,
    anchors,
    update({ volts, rail }, clock) {
      const { dt, still } = clock;
      let moving = transistor.update(volts, clock);
      const target = rail === "supply" ? -LEVER.angle : LEVER.angle;
      lever.rotation.z = approach(lever.rotation.z, target, dt, still, 14);
      moving ||= lever.rotation.z !== target;

      const flow = currentInto(volts, rail);
      if (!still) lap += dt * FLOW_PER_S * flow;
      dotMaterial.opacity = Math.min(1, Math.abs(flow) * 3);
      current.visible = dotMaterial.opacity > 0.01;
      dots.forEach((d, i) => d.position.copy(along(lap + i / DOTS, at)));
      return moving;
    },
  };
}
