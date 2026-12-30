import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../../i18n";
import { useTraining, type Trainable } from "../../../components/viz";
import type { Tiny } from "../../nlp/transformer/tiny";
import { POLICY_STEPS, policyTrainer, unsureThings } from "./policy";
import { type Base, cloneModel, PRETRAIN_STEPS, pretrainer } from "./tinyChat";

/** The pre-trained base model of this phase, trained once per language and shared by every page. */
function useBase(lang: Lang) {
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

/**
 * The policy of an RL stage: a copy of the briefly tuned chat model `ref`, which the stage updates in place. Call
 * `changed` after each update, so `version` moves and views that read the copy are computed again. `reset` copies `ref`
 * again and runs `onReset`. `things` are the three held-out things whose color `ref` is least sure of.
 */
export function usePolicy(lang: Lang, onReset: () => void) {
  const { base, model, progress } = useTuned(lang, "align-policy", policyTrainer, POLICY_STEPS);
  const ref = model?.model ?? null;
  const policy = useRef<Tiny | null>(null);
  const [version, setVersion] = useState(0);
  const latest = useRef(onReset);
  latest.current = onReset;
  const changed = () => setVersion((v) => v + 1);
  const reset = () => {
    policy.current = ref ? cloneModel(ref) : null;
    latest.current();
    changed();
  };
  useEffect(reset, [ref]);
  const things = useMemo(() => (ref && base ? unsureThings(ref, base.world, 3) : []), [ref, base]);
  return { base, ref, policy, version, changed, reset, things, progress };
}
