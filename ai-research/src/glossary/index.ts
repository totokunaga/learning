import type { Entry } from "./types";
import { terms as math } from "./math";
import { terms as ml } from "./ml";
import { terms as dl } from "./dl";
import { terms as nlp } from "./nlp";
import { terms as pretrain } from "./pretrain";
import { terms as align } from "./align";
import { terms as infra } from "./infra";

/** One file per phase, so two authors never edit the same one. A term lives in the file of the phase that explains it. */
export const glossaries = { math, ml, dl, nlp, pretrain, align, infra } as const;

export const GLOSSARY = { ...math, ...ml, ...dl, ...nlp, ...pretrain, ...align, ...infra };

export type TermId = keyof typeof GLOSSARY;

export const termsOf = (hash: string): readonly (Entry & { id: string })[] =>
  Object.entries(GLOSSARY as Record<string, Entry>)
    .filter(([, e]) => e.home === hash)
    .map(([id, e]) => ({ id, ...e }));
