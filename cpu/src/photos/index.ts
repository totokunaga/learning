import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as materials } from "./manifest/materials";
import { photos as logic } from "./manifest/logic";
import { photos as cpu } from "./manifest/cpu";
import materialsMeta from "./generated/materials.json";
import logicMeta from "./generated/logic.json";
import cpuMeta from "./generated/cpu.json";

export const manifests = { materials, logic, cpu } as const;

export type PhotoId = (typeof materials | typeof logic | typeof cpu)[number]["id"];

const fetched = new Map(([...materialsMeta, ...logicMeta, ...cpuMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...materials, ...logic, ...cpu] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
