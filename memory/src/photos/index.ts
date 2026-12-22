import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as physical } from "./manifest/physical";
import { photos as addressing } from "./manifest/addressing";
import { photos as program } from "./manifest/program";
import physicalMeta from "./generated/physical.json";
import addressingMeta from "./generated/addressing.json";
import programMeta from "./generated/program.json";

export const manifests = { physical, addressing, program } as const;

export type PhotoId = (typeof physical | typeof addressing | typeof program)[number]["id"];

const fetched = new Map(([...physicalMeta, ...addressingMeta, ...programMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...physical, ...addressing, ...program] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
