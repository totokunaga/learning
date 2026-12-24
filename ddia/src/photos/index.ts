import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as foundations } from "./manifest/foundations";
import { photos as distributed } from "./manifest/distributed";
import { photos as derived } from "./manifest/derived";
import foundationsMeta from "./generated/foundations.json";
import distributedMeta from "./generated/distributed.json";
import derivedMeta from "./generated/derived.json";

export const manifests = { foundations, distributed, derived } as const;

export type PhotoId = (typeof manifests)[keyof typeof manifests][number]["id"];

const fetched = new Map(([...foundationsMeta, ...distributedMeta, ...derivedMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  (Object.values(manifests).flat() as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
