import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as basics } from "./manifest/basics";
import { photos as outages } from "./manifest/outages";
import { photos as techniques } from "./manifest/techniques";
import basicsMeta from "./generated/basics.json";
import outagesMeta from "./generated/outages.json";
import techniquesMeta from "./generated/techniques.json";

export const manifests = { basics, outages, techniques } as const;

export type PhotoId = (typeof basics | typeof outages | typeof techniques)[number]["id"];

const fetched = new Map(([...basicsMeta, ...outagesMeta, ...techniquesMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...basics, ...outages, ...techniques] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
