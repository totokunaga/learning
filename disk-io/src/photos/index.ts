import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as hardware } from "./manifest/hardware";
import { photos as flash } from "./manifest/flash";
import { photos as system } from "./manifest/system";
import hardwareMeta from "./generated/hardware.json";
import flashMeta from "./generated/flash.json";
import systemMeta from "./generated/system.json";

export const manifests = { hardware, flash, system } as const;

export type PhotoId = (typeof hardware | typeof flash | typeof system)[number]["id"];

const fetched = new Map(([...hardwareMeta, ...flashMeta, ...systemMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...hardware, ...flash, ...system] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
