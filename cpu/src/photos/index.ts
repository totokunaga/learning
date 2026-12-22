import type { PhotoMeta } from "./types";
import { photos as materials } from "./manifest/materials";
import { photos as logic } from "./manifest/logic";
import { photos as cpu } from "./manifest/cpu";
import materialsMeta from "./generated/materials.json";
import logicMeta from "./generated/logic.json";
import cpuMeta from "./generated/cpu.json";

export const manifests = { materials, logic, cpu } as const;

export type PhotoId = (typeof materials | typeof logic | typeof cpu)[number]["id"];

export const PHOTOS: ReadonlyMap<string, PhotoMeta> = new Map(
  ([...materialsMeta, ...logicMeta, ...cpuMeta] as PhotoMeta[]).map((p) => [p.id, p]),
);
