import { BoxGeometry, ExtrudeGeometry, Group, Shape } from "three";
import type { SsdPart } from "./parts";
import { partMesh, type DriveModel, type Look } from "./model3d";

/** An M.2 2280 board is 22 mm wide and 80 mm long. Boards are usually 0.8 mm thick. */
export const BOARD = { l: 80, w: 22, thick: 0.8 } as const;
const FINGER_LENGTH = 4;
/** The key notch, cut into the connector end. */
const NOTCH = { z: 6.5, w: 1.2 } as const;
const SCREW_R = 1.75;

const PCB: Look = { color: 0x1d6b45, roughness: 0.6 };
const CHIP: Look = { color: 0x1c1f26, roughness: 0.4 };
const GOLD: Look = { color: 0xe8b84a, metalness: 1, roughness: 0.28 };
const PASSIVE: Look = { color: 0xc9b27a, roughness: 0.5 };

const box = (part: SsdPart, look: Look, [w, h, d]: readonly [number, number, number], [x, y, z]: readonly [number, number, number]) => {
  const m = partMesh(part, new BoxGeometry(w, h, d), look);
  m.position.set(x, y, z);
  return m;
};

/** The board outline in the xz plane: the notch at the connector end and a half-circle for the screw at the far end. */
function outline(): Shape {
  const x0 = -BOARD.l / 2;
  const x1 = BOARD.l / 2;
  const half = BOARD.w / 2;
  const s = new Shape();
  s.moveTo(x0, -half);
  s.lineTo(x1, -half);
  s.lineTo(x1, -SCREW_R);
  s.absarc(x1, 0, SCREW_R, -Math.PI / 2, Math.PI / 2, true);
  s.lineTo(x1, half);
  s.lineTo(x0, half);
  s.lineTo(x0, NOTCH.z + NOTCH.w / 2);
  s.lineTo(x0 + FINGER_LENGTH, NOTCH.z + NOTCH.w / 2);
  s.lineTo(x0 + FINGER_LENGTH, NOTCH.z - NOTCH.w / 2);
  s.lineTo(x0, NOTCH.z - NOTCH.w / 2);
  s.closePath();
  return s;
}

/** Pad centers across the board's width, 0.5 mm apart, skipping the notch. */
export function fingerZs(): number[] {
  const zs: number[] = [];
  for (let z = -BOARD.w / 2 + 0.75; z < BOARD.w / 2 - 0.5; z += 0.5) {
    if (Math.abs(z - NOTCH.z) > NOTCH.w / 2 + 0.2) zs.push(z);
  }
  return zs;
}

export function buildSsd(): DriveModel {
  const root = new Group();
  const geometry = new ExtrudeGeometry(outline(), { depth: BOARD.thick, bevelEnabled: false, curveSegments: 24 });
  geometry.rotateX(Math.PI / 2);
  const board = partMesh("board", geometry, PCB);
  board.position.y = BOARD.thick;
  root.add(board);

  const top = BOARD.thick;
  const x0 = -BOARD.l / 2;
  /** Pins alternate between the two faces, as on a real M.2 card. */
  fingerZs().forEach((z, i) => {
    const y = i % 2 ? top + 0.02 : -0.02;
    root.add(box("connector", GOLD, [FINGER_LENGTH - 0.4, 0.04, 0.34], [x0 + FINGER_LENGTH / 2, y, z]));
  });

  root.add(box("controller", CHIP, [12, 1.1, 12], [-25, top + 0.55, 0]));
  root.add(box("dram", CHIP, [8, 1, 10], [-12, top + 0.5, 0]));
  for (const x of [5, 23]) root.add(box("nand", CHIP, [14, 1.2, 16], [x, top + 0.6, 0]));

  const passives: readonly (readonly [number, number])[] = [
    [-33, -7], [-33, -5.5], [-33, 7.5], [-17.5, -8], [-17.5, 8], [-6, -9], [-6, 9], [14, -9.5], [14, 9.5], [32.5, -8], [32.5, 8],
  ];
  for (const [x, z] of passives) root.add(box("board", PASSIVE, [1, 0.5, 0.6], [x, top + 0.25, z]));

  root.position.y = -BOARD.thick / 2;
  return { root, tick: () => {} };
}
