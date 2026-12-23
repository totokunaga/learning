import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../../../components/ThreeView";
import { BLOCK_SIZE, KEYS, MAPPERS, MAX_REDUCERS, placeOf, reducerState, type Job, type Key, type Place } from "./job";

export type FactoryState = { readonly job: Job; readonly tick: number; readonly focus: Key | null };

/** Which theme color stands for each page. The legend under the scene uses the same CSS variables. */
export const KEY_COLOR: Record<Key, "electron" | "accent" | "warn" | "accent2" | "good" | "bad"> = {
  "/blog": "electron",
  "/home": "accent",
  "/news": "warn",
  "/shop": "accent2",
  "/team": "good",
  "/viral": "bad",
};

const MAPPER_Z = -2.5;
const MAPPER_GAP = 2.6;
const MACHINE = { w: 2.0, h: 0.45, d: 1.2 };
const BIN_Z = MAPPER_Z + 1.05;
const BIN_GAP = 0.55;
const REDUCER_Z = 2.3;
const REDUCER_GAP = 2.1;
const REDUCER = { w: 1.3, h: 0.45, d: 1.1 };
const CUBE = 0.24;
const LAYER = 0.26;
const TILE_SCALE = new THREE.Vector3(1.5, 0.5, 1.5);
const ONE = new THREE.Vector3(1, 1, 1);
const GONE = new THREE.Vector3(0.01, 0.01, 0.01);
const EASE = 7;

const mapperX = (m: number) => (m - (MAPPERS - 1) / 2) * MAPPER_GAP;
const reducerX = (r: number, reducers: number) => (r - (reducers - 1) / 2) * REDUCER_GAP;
const binX = (m: number, r: number, reducers: number) => mapperX(m) + (r - (reducers - 1) / 2) * BIN_GAP;
const beltStart = (m: number, r: number, reducers: number) => new THREE.Vector3(binX(m, r, reducers), 0, BIN_Z + 0.28);
const beltEnd = (r: number, reducers: number) => new THREE.Vector3(reducerX(r, reducers), 0, REDUCER_Z - REDUCER.d / 2);

/** Two cubes per layer. `j` counts from the bottom. */
const layered = (x: number, baseY: number, z: number, j: number) =>
  new THREE.Vector3(x + ((j % 2) - 0.5) * (CUBE + 0.03), baseY + CUBE / 2 + Math.floor(j / 2) * LAYER, z);

function target(p: Place, reducers: number): { pos: THREE.Vector3; scale: THREE.Vector3 } {
  switch (p.kind) {
    case "input": {
      const col = p.slot % (BLOCK_SIZE / 2);
      const row = Math.floor(p.slot / (BLOCK_SIZE / 2));
      return {
        pos: new THREE.Vector3(mapperX(p.mapper) + (col - 1.5) * 0.48, MACHINE.h + 0.06, MAPPER_Z + (row - 0.5) * 0.48),
        scale: TILE_SCALE,
      };
    }
    case "bin":
      // A bin fills from the bottom as the mapper files each pair.
      return { pos: layered(binX(p.mapper, p.reducer, reducers), 0.04, BIN_Z, p.slot), scale: ONE };
    case "belt": {
      const f = 0.15 + 0.7 * ((p.slot + 0.5) / p.of);
      const pos = beltStart(p.mapper, p.reducer, reducers).lerp(beltEnd(p.reducer, reducers), f);
      pos.y = 0.03 + CUBE / 2;
      return { pos, scale: ONE };
    }
    case "pile":
      // The reducer adds slot 0 first, so slot 0 sits on top and the pile shrinks from the top.
      return { pos: layered(reducerX(p.reducer, reducers), REDUCER.h, REDUCER_Z, p.of - 1 - p.slot), scale: ONE };
    case "reduced":
      return { pos: new THREE.Vector3(reducerX(p.reducer, reducers), REDUCER.h * 0.5, REDUCER_Z), scale: GONE };
  }
}

/** A factory floor: three machines with input blocks at the back, reducers at the front, belts for the shuffle between. */
export function buildFactory(ctx: SceneContext): SceneHandle<FactoryState> {
  const { scene, colors } = ctx;
  const flat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 8.6), flat(colors.panel));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.001, 0);
  scene.add(floor);

  const machineGeom = new THREE.BoxGeometry(MACHINE.w, MACHINE.h, MACHINE.d);
  const mappers = Array.from({ length: MAPPERS }, (_, m) => {
    const mesh = new THREE.Mesh(machineGeom, flat(colors.line, { emissive: colors.accent, emissiveIntensity: 0 }));
    mesh.position.set(mapperX(m), MACHINE.h / 2, MAPPER_Z);
    const label = ctx.label(`m${m}`, { size: 0.3, background: colors.panel2, bold: true });
    label.position.set(mapperX(m), MACHINE.h + 0.75, MAPPER_Z - 0.35);
    scene.add(mesh, label);
    return mesh;
  });

  const plateGeom = new THREE.BoxGeometry(0.5, 0.04, 0.5);
  const beltGeom = new THREE.BoxGeometry(1, 1, 1);
  const bins: THREE.Mesh[][] = [];
  const belts: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[][] = [];
  for (let m = 0; m < MAPPERS; m++) {
    bins.push([]);
    belts.push([]);
    for (let r = 0; r < MAX_REDUCERS; r++) {
      const plate = new THREE.Mesh(plateGeom, flat(colors.off));
      const belt = new THREE.Mesh(beltGeom, flat(colors.muted.clone(), { transparent: true, opacity: 0.35 }));
      scene.add(plate, belt);
      bins[m]!.push(plate);
      belts[m]!.push(belt);
    }
  }

  const reducerGeom = new THREE.BoxGeometry(REDUCER.w, REDUCER.h, REDUCER.d);
  const reducers = Array.from({ length: MAX_REDUCERS }, (_, r) => {
    const mesh = new THREE.Mesh(reducerGeom, flat(colors.line, { emissive: colors.accent, emissiveIntensity: 0 }));
    const label = ctx.label(`r${r}`, { size: 0.3, background: colors.panel2, bold: true });
    scene.add(mesh, label);
    return { mesh, label };
  });

  const cubeGeom = new THREE.BoxGeometry(CUBE, CUBE, CUBE);
  type Live = { mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>; pos: THREE.Vector3; scale: THREE.Vector3; key: Key };
  let tokens: Live[] = [];
  let first = true;
  let working = { mappers: [] as boolean[], reducers: [] as ("idle" | "working" | "done")[] };

  const ensureTokens = (job: Job) => {
    while (tokens.length < job.tokens.length) {
      const mesh = new THREE.Mesh(cubeGeom, flat(colors.muted.clone(), { transparent: true }));
      scene.add(mesh);
      tokens.push({ mesh, pos: new THREE.Vector3(), scale: new THREE.Vector3(), key: KEYS[0] });
    }
  };

  const layout = (reducersCount: number) => {
    for (let m = 0; m < MAPPERS; m++)
      for (let r = 0; r < MAX_REDUCERS; r++) {
        const on = r < reducersCount;
        const plate = bins[m]![r]!;
        const belt = belts[m]![r]!;
        plate.visible = belt.visible = on;
        if (!on) continue;
        plate.position.set(binX(m, r, reducersCount), 0.02, BIN_Z);
        const a = beltStart(m, r, reducersCount);
        const b = beltEnd(r, reducersCount);
        const d = b.clone().sub(a);
        belt.position.copy(a).add(b).multiplyScalar(0.5).setY(0.012);
        belt.scale.set(0.12, 0.02, d.length());
        belt.rotation.y = Math.atan2(d.x, d.z);
      }
    reducers.forEach(({ mesh, label }, r) => {
      const on = r < reducersCount;
      mesh.visible = label.visible = on;
      mesh.position.set(reducerX(r, reducersCount), REDUCER.h / 2, REDUCER_Z);
      label.position.set(reducerX(r, reducersCount), REDUCER.h * 0.5, REDUCER_Z + REDUCER.d / 2 + 0.35);
    });
  };

  return {
    update({ job, tick, focus }) {
      ensureTokens(job);
      layout(job.reducers);
      tokens.forEach((live, i) => {
        const t = job.tokens[i];
        live.mesh.visible = !!t;
        if (!t) return;
        live.key = t.key;
        live.mesh.userData.pick = t.key;
        const place = placeOf(job, t, tick);
        const goal = target(place, job.reducers);
        live.pos.copy(goal.pos);
        live.scale.copy(goal.scale);
        const raw = place.kind === "input" && focus !== t.key;
        const mat = live.mesh.material;
        mat.color.copy(raw ? colors.muted : colors[KEY_COLOR[t.key]]);
        mat.opacity = focus && focus !== t.key ? 0.18 : 1;
        mat.depthWrite = mat.opacity === 1;
        if (first || ctx.reduced) {
          live.mesh.position.copy(goal.pos);
          live.mesh.scale.copy(goal.scale);
        }
      });
      first = false;

      for (let m = 0; m < MAPPERS; m++)
        for (let r = 0; r < job.reducers; r++) {
          const lit = focus !== null && job.tokens.some((t) => t.key === focus && t.reducer === r);
          const mat = belts[m]![r]!.material;
          mat.color.copy(lit ? colors[KEY_COLOR[focus!]] : colors.muted);
          mat.opacity = lit ? 0.9 : 0.35;
        }

      working = {
        mappers: mappers.map(() => tick > 0 && tick < job.mapEnd),
        reducers: reducers.map((_, r) => {
          if (r >= job.reducers) return "idle";
          const s = reducerState(job, r, tick);
          return s.kind === "working" && tick > job.shuffleEnd ? "working" : s.kind === "done" ? "done" : "idle";
        }),
      };
      reducers.forEach(({ mesh }, r) => {
        mesh.material.color.copy(colors.line).lerp(colors.good, working.reducers[r] === "done" ? 0.45 : 0);
      });
      if (ctx.reduced) glow(0);
    },
    tick(dt, elapsed) {
      const k = 1 - Math.exp(-dt * EASE);
      for (const live of tokens) {
        live.mesh.position.lerp(live.pos, k);
        live.mesh.scale.lerp(live.scale, k);
      }
      glow(elapsed);
    },
  };

  function glow(elapsed: number) {
    const pulse = ctx.reduced ? 0.15 : 0.12 + 0.1 * Math.sin(elapsed * 6);
    mappers.forEach((mesh, m) => (mesh.material.emissiveIntensity = working.mappers[m] ? pulse : 0));
    reducers.forEach(({ mesh }, r) => (mesh.material.emissiveIntensity = working.reducers[r] === "working" ? pulse : 0));
  }
}
