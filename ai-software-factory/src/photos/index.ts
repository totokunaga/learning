import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as idea } from "./manifest/idea";
import { photos as making } from "./manifest/making";
import { photos as running } from "./manifest/running";
import ideaMeta from "./generated/idea.json";
import makingMeta from "./generated/making.json";
import runningMeta from "./generated/running.json";

export const manifests = { idea, making, running } as const;

export type PhotoId = (typeof manifests)[keyof typeof manifests][number]["id"];

const fetched = new Map(([...ideaMeta, ...makingMeta, ...runningMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  (Object.values(manifests).flat() as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
