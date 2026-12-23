import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as materials } from "./manifest/materials";
import { photos as logic } from "./manifest/logic";
import { photos as cpu } from "./manifest/cpu";
import { photos as physical } from "./manifest/physical";
import { photos as addressing } from "./manifest/addressing";
import { photos as program } from "./manifest/program";
import { photos as hardware } from "./manifest/hardware";
import { photos as flash } from "./manifest/flash";
import { photos as system } from "./manifest/system";
import materialsMeta from "./generated/materials.json";
import logicMeta from "./generated/logic.json";
import cpuMeta from "./generated/cpu.json";
import physicalMeta from "./generated/physical.json";
import addressingMeta from "./generated/addressing.json";
import programMeta from "./generated/program.json";
import hardwareMeta from "./generated/hardware.json";
import flashMeta from "./generated/flash.json";
import systemMeta from "./generated/system.json";

export const manifests = { materials, logic, cpu, physical, addressing, program, hardware, flash, system } as const;

export type PhotoId = (typeof manifests)[keyof typeof manifests][number]["id"];

const fetched = new Map(
  (
    [
      ...materialsMeta,
      ...logicMeta,
      ...cpuMeta,
      ...physicalMeta,
      ...addressingMeta,
      ...programMeta,
      ...hardwareMeta,
      ...flashMeta,
      ...systemMeta,
    ] as PhotoMeta[]
  ).map((m) => [m.id, m]),
);

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  (Object.values(manifests).flat() as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
