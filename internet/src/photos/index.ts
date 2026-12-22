import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as phone } from "./manifest/phone";
import { photos as network } from "./manifest/network";
import { photos as page } from "./manifest/page";
import phoneMeta from "./generated/phone.json";
import networkMeta from "./generated/network.json";
import pageMeta from "./generated/page.json";

export const manifests = { phone, network, page } as const;

export type PhotoId = (typeof phone | typeof network | typeof page)[number]["id"];

const fetched = new Map(([...phoneMeta, ...networkMeta, ...pageMeta] as PhotoMeta[]).map((m) => [m.id, m]));

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  ([...phone, ...network, ...page] as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
