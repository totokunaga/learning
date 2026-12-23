import { BoxGeometry, Color, Group, MeshStandardMaterial, type Object3D } from "three";
import { anchor, type Palette, type SceneModel } from "../../../components/sceneModel";
import { ARM_LENGTH, headAt, PIVOT, PLATTER, SECTORS, sectorSpanDeg, TRACK_WIDTH, trackRadius } from "./disk";
import { buildActuator, buildSpinner, mesh, wedge, yaw } from "./driveParts";

export type SeekState = {
  readonly platterDeg: number;
  /** Track under the head, fractional while seeking. */
  readonly track: number;
  /** The sector being read, and whether the read has finished. */
  readonly target: { readonly track: number; readonly sector: number; readonly done: boolean } | null;
  /** Degrees the target sector still has to turn to reach the head. The scene marks this stretch of track. */
  readonly gapDeg: number;
  /** The head is seeking, waiting or reading. */
  readonly busy: boolean;
};
export type SectorId = `${number}:${number}`;
export type SeekLabel = "head" | "arm" | "coil";
export type SeekModel = SceneModel<SeekState, SeekLabel, SectorId>;

export const sectorId = (track: number, sector: number): SectorId => `${track}:${sector}`;
export const sectorOf = (id: SectorId) => {
  const [track, sector] = id.split(":").map(Number) as [number, number];
  return { track, sector };
};

/**
 * A platter seen from above with its tracks split into sectors, and the arm that swings the head between tracks.
 * It uses the geometry of `disk.ts`, with the platter's center at the origin. The tracks are not to scale.
 */
const HUB_R = 58;
/** Tracks alternate between two grays, so each ring reads on its own. */
const TRACK_GRAYS = [0xd2d9e4, 0xc3cbd9] as const;
const SECTOR_GAP_DEG = 0.8;
const SECTOR_Y = 0.25;
const INDEX_MARK = 0x6b7489;
const DASH_DEG = 4;
const DASH_FILL = 0.6;
const DASHES = 360 / DASH_DEG;

export function buildSeek(palette: Palette): SeekModel {
  const root = new Group();
  const spinner = buildSpinner(PLATTER.r, HUB_R, 1);
  const glow = (c: Color, emissiveIntensity: number) => new MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c.clone(), emissiveIntensity });
  const grays = TRACK_GRAYS.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.2 }));
  const waiting = glow(palette.warn, 0.35);
  const read = glow(palette.accent, 0.35);

  const sectors = SECTORS.map((count, tr) => {
    const r = trackRadius(tr);
    const span = sectorSpanDeg(tr);
    return Array.from({ length: count }, (_, k) => {
      const m = mesh(wedge(r - TRACK_WIDTH / 2 + 1, r + TRACK_WIDTH / 2 - 1, k * span + SECTOR_GAP_DEG, (k + 1) * span - SECTOR_GAP_DEG), grays[tr % 2]!, 0, SECTOR_Y, 0);
      m.name = `sector-${tr}-${k}`;
      m.userData.sector = sectorId(tr, k);
      spinner.add(m);
      return m;
    });
  });
  /** A mark along angle 0, on the gaps between sectors, so the turning is easy to follow. */
  const r0 = trackRadius(0) - 12;
  const r1 = PLATTER.r - 4;
  spinner.add(mesh(new BoxGeometry(r1 - r0, 0.5, 2), new MeshStandardMaterial({ color: INDEX_MARK, roughness: 0.6 }), (r0 + r1) / 2, SECTOR_Y + 0.1, 0));

  const actuator = buildActuator(ARM_LENGTH, 1, palette.accent);
  actuator.group.position.set(PIVOT.x - PLATTER.x, 0, PIVOT.y - PLATTER.y);
  actuator.group.rotation.y = yaw(headAt(2).armDeg);

  /** The stretch of track between the head and the sector it waits for, as dashes that go out as the sector comes around. */
  const gap = new Group();
  gap.name = "gap";
  const dashMaterial = glow(palette.warn, 0.5);
  const dash = new BoxGeometry(4, 0.6, 1);
  const dashes = Array.from({ length: DASHES }, () => {
    const d = mesh(dash, dashMaterial);
    gap.add(d);
    return d;
  });
  let dashRadius = -1;
  const placeDashes = (r: number) => {
    if (r === dashRadius) return;
    dashRadius = r;
    dashes.forEach((d, i) => {
      const a = (i + DASH_FILL / 2) * DASH_DEG;
      d.position.set(r * Math.cos((a * Math.PI) / 180), SECTOR_Y + 0.6, r * Math.sin((a * Math.PI) / 180));
      d.rotation.y = yaw(a);
      d.scale.z = (r * DASH_FILL * DASH_DEG * Math.PI) / 180;
    });
  };
  placeDashes(trackRadius(2));

  root.add(spinner, actuator.group, gap);

  const anchors = {
    head: anchor(actuator.slider, 0, 2, 0, "above"),
    arm: anchor(actuator.group, ARM_LENGTH * 0.42, 12, 0, "above"),
    coil: anchor(actuator.group, -50, 10, 0, "below"),
  };


  return {
    root,
    anchors,
    update({ platterDeg, track, target, gapDeg, busy }) {
      spinner.rotation.y = yaw(platterDeg);
      actuator.group.rotation.y = yaw(headAt(track).armDeg);
      sectors.forEach((ring, tr) =>
        ring.forEach((m, k) => {
          const on = target?.track === tr && target.sector === k;
          m.material = on ? (target.done ? read : waiting) : grays[tr % 2]!;
        }),
      );
      actuator.setBusy(busy);

      gap.visible = target !== null && gapDeg > 0.5;
      if (target) {
        placeDashes(trackRadius(target.track));
        gap.rotation.y = yaw(headAt(target.track).headDeg);
        dashes.forEach((d, i) => (d.visible = (i + DASH_FILL) * DASH_DEG <= gapDeg));
      }
      return false;
    },
    pick(hit) {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (o.userData.sector) return o.userData.sector as SectorId;
      return null;
    },
  };
}
