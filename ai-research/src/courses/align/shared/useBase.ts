import type { Lang } from "../../../i18n";
import { type Trainable, useTraining } from "../../nlp/shared/useTraining";
import { POLICY_STEPS, policyTrainer } from "./policy";
import { type Base, PRETRAIN_STEPS, pretrainer } from "./tinyChat";

/** The pre-trained base model of this phase, trained once per language and shared by every page. */
export function useBase(lang: Lang) {
  const r = useTraining(`align-base-${lang}`, () => pretrainer(lang), PRETRAIN_STEPS);
  return { base: r.model?.base ?? null, progress: r.progress };
}

const IDLE: Trainable = { step: () => {} };

/**
 * Trains `make(base)` once the base model is ready. `progress` covers both, from 0 to 1. `key` names everything
 * `make` depends on.
 */
export function useTuned<M extends Trainable>(lang: Lang, key: string, make: (base: Base) => M, steps: number): { base: Base | null; model: M | null; progress: number } {
  const { base, progress: first } = useBase(lang);
  const r = useTraining<Trainable>(base ? `${key}-${lang}` : "align-idle", () => (base ? make(base) : IDLE), base ? steps : 1);
  const model = base && r.model !== IDLE ? (r.model as M | null) : null;
  return { base, model, progress: base ? 0.5 + 0.5 * r.progress : 0.5 * first };
}

/** The briefly tuned chat model that the RL pages start from. */
export const usePolicy = (lang: Lang) => useTuned(lang, "align-policy", policyTrainer, POLICY_STEPS);
