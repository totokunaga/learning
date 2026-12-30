import type { Photo, PhotoMeta, PhotoSpec } from "./types";
import { photos as math } from "./manifest/math";
import { photos as ml } from "./manifest/ml";
import { photos as dl } from "./manifest/dl";
import { photos as nlp } from "./manifest/nlp";
import { photos as pretrain } from "./manifest/pretrain";
import { photos as align } from "./manifest/align";
import { photos as infra } from "./manifest/infra";
import mathMeta from "./generated/math.json";
import mlMeta from "./generated/ml.json";
import dlMeta from "./generated/dl.json";
import nlpMeta from "./generated/nlp.json";
import pretrainMeta from "./generated/pretrain.json";
import alignMeta from "./generated/align.json";
import infraMeta from "./generated/infra.json";

export const manifests = { math, ml, dl, nlp, pretrain, align, infra } as const;

export type PhotoId = (typeof manifests)[keyof typeof manifests][number]["id"];

const fetched = new Map(
  ([...mathMeta, ...mlMeta, ...dlMeta, ...nlpMeta, ...pretrainMeta, ...alignMeta, ...infraMeta] as PhotoMeta[]).map((m) => [m.id, m]),
);

export const PHOTOS: ReadonlyMap<string, Photo> = new Map(
  (Object.values(manifests).flat() as readonly PhotoSpec[]).flatMap((spec) => {
    const meta = fetched.get(spec.id);
    return meta ? [[spec.id, { ...spec, ...meta }] as const] : [];
  }),
);
