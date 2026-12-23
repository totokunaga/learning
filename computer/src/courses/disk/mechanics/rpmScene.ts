import { Group, MeshStandardMaterial } from "three";
import { anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { buildActuator, buildSpinner, mesh, wedge, yaw } from "./driveParts";

export type RpmState = {
  readonly platterDeg: number;
  /** Where the sector the head waits for starts, on the platter. Null when the head waits for nothing. */
  readonly waitingDeg: number | null;
};
export type RpmLabel = "rpm";
export type RpmModel = SceneModel<RpmState, RpmLabel>;

/** The head sits at angle 0, to the right of the spindle. */
export const HEAD_DEG = 0;
const SECTOR_DEG = 24;

/**
 * A platter seen from above, with one ring of sectors and the arm holding the head over it. Not to scale.
 * The arm and its pivot keep the proportions of the drive in the materials lesson.
 */
const DISK_R = 132;
const K = DISK_R / 196;
const BAND = { inner: DISK_R - 34, outer: DISK_R - 4 } as const;
const HUB_R = 40;
const TRACK_GRAYS = [0xd2d9e4, 0xc3cbd9] as const;
const SECTOR_GAP_DEG = 0.8;
const SECTOR_Y = 0.2;
const HEAD_R = DISK_R - 18;
/** The pivot sits outside the platter, toward the student, about 1.43 platter radii from the spindle, as in a 3.5-inch drive. */
const PIVOT = { x: 122, z: 145 } as const;

export function buildRpm(palette: Palette): RpmModel {
  const root = new Group();
  const spinner = buildSpinner(DISK_R, HUB_R, K);
  const grays = TRACK_GRAYS.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.2 }));
  for (let k = 0; k < 360 / SECTOR_DEG; k++)
    spinner.add(mesh(wedge(BAND.inner, BAND.outer, k * SECTOR_DEG + SECTOR_GAP_DEG, (k + 1) * SECTOR_DEG - SECTOR_GAP_DEG), grays[k % 2]!, 0, SECTOR_Y, 0));

  const waiting = mesh(
    wedge(BAND.inner, BAND.outer, 0, SECTOR_DEG),
    new MeshStandardMaterial({ color: palette.warn, roughness: 0.5, emissive: palette.warn.clone(), emissiveIntensity: 0.35 }),
    0,
    SECTOR_Y + 0.2,
    0,
  );
  waiting.name = "waiting";
  spinner.add(waiting);

  const head = { x: HEAD_R * Math.cos((HEAD_DEG * Math.PI) / 180), z: HEAD_R * Math.sin((HEAD_DEG * Math.PI) / 180) };
  const actuator = buildActuator(Math.hypot(head.x - PIVOT.x, head.z - PIVOT.z), K, palette.accent);
  actuator.group.position.set(PIVOT.x, 0, PIVOT.z);
  actuator.group.rotation.y = yaw((Math.atan2(head.z - PIVOT.z, head.x - PIVOT.x) * 180) / Math.PI);

  root.add(spinner, actuator.group);

  return {
    root,
    anchors: { rpm: anchor(spinner, 0, 14 * K, 0) },
    update({ platterDeg, waitingDeg }) {
      spinner.rotation.y = yaw(platterDeg);
      waiting.visible = waitingDeg !== null;
      waiting.rotation.y = yaw(waitingDeg ?? 0);
      actuator.setBusy(waitingDeg !== null);
      return false;
    },
  };
}
