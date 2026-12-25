import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as people } from "./manifest/people";
import { photos as early } from "./manifest/early";
import { photos as republic } from "./manifest/republic";
import { photos as after } from "./manifest/after";
import peopleMeta from "./generated/people.json";
import earlyMeta from "./generated/early.json";
import republicMeta from "./generated/republic.json";
import afterMeta from "./generated/after.json";

export const manifests = { people, early, republic, after } as const;

export type PhotoId = (typeof manifests)[keyof typeof manifests][number]["id"];

const fetched = new Map(
  ([...peopleMeta, ...earlyMeta, ...republicMeta, ...afterMeta] as PhotoMeta[]).map((m) => [m.id, m]),
);

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  (Object.values(manifests).flat() as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
