import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as ancient } from "./manifest/ancient";
import { photos as medieval } from "./manifest/medieval";
import { photos as modern } from "./manifest/modern";
import ancientMeta from "./generated/ancient.json";
import medievalMeta from "./generated/medieval.json";
import modernMeta from "./generated/modern.json";

export const manifests = { ancient, medieval, modern } as const;

export type PhotoId = (typeof ancient | typeof medieval | typeof modern)[number]["id"];

const fetched = new Map(([...ancientMeta, ...medievalMeta, ...modernMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...ancient, ...medieval, ...modern] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
