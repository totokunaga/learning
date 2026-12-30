import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { CASE_LABEL, CasePicture } from "./CasePicture";
import { BASE, SENTENCES, settle, type Behavior, type Outcome, type SentenceId } from "./spec";

const EXTRA: Bi = { en: "Also adds storage, accounts, or repeating meetings", ja: "データの保存、アカウント、繰り返しの会議も作る" };

const CASE_OUTCOME: Readonly<Record<Outcome, Bi>> = {
  yes: { en: "Allowed", ja: "予約できる" },
  no: { en: "Refused", ja: "断る" },
  guess: { en: "A guess", ja: "推測まかせ" },
};
const EXTRA_OUTCOME: Readonly<Record<Outcome, Bi>> = { ...CASE_OUTCOME, yes: { en: "Yes", ja: "作る" }, no: { en: "No", ja: "作らない" } };

function BehaviorRow({ id, outcome }: { id: Behavior; outcome: Outcome }) {
  const t = useT();
  const isCase = id !== "extra-features";
  return (
    <li className={`ctx-behavior ${outcome}`}>
      {isCase ? <CasePicture id={id} /> : <span className="ctx-behavior-extra mono" aria-hidden>+ + +</span>}
      <span className="ctx-behavior-name">{t(isCase ? CASE_LABEL[id] : EXTRA)}</span>
      <motion.span key={outcome} className="ctx-verdict" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {t((isCase ? CASE_OUTCOME : EXTRA_OUTCOME)[outcome])}
      </motion.span>
    </li>
  );
}

export function SpecSharpener() {
  const t = useT();
  const [added, setAdded] = useState<ReadonlySet<SentenceId>>(new Set());
  const { programs, behaviors } = settle(added);
  const guesses = behaviors.filter((b) => b.outcome === "guess").length;

  const toggle = (id: SentenceId) => {
    const next = new Set(added);
    if (!next.delete(id)) next.add(id);
    setAdded(next);
  };

  return (
    <div>
      <div className="ctx-paper">
        <div className="ctx-paper-name mono">{"spec.md"}</div>
        <p className="ctx-sentence base">{t(BASE)}</p>
        {SENTENCES.map((s) => {
          const on = added.has(s.id);
          return (
            <button key={s.id} type="button" className={on ? "ctx-sentence on" : "ctx-sentence"} aria-pressed={on} onClick={() => toggle(s.id)}>
              <span className="ctx-sentence-mark" aria-hidden>
                {on ? "✓" : "+"}
              </span>
              {t(s.text)}
            </button>
          );
        })}
      </div>

      <div className="ctx-counts" aria-live="polite">
        <div>
          <span className={programs > 1 ? "ctx-count mono warn" : "ctx-count mono"}>{programs}</span>{" "}
          <T en={programs === 1 ? "program fits this spec" : "different programs fit this spec"} ja="通りのプログラムが、この仕様に当てはまる" />
        </div>
        <div>
          <span className={guesses ? "ctx-count mono warn" : "ctx-count mono"}>{guesses}</span>{" "}
          <T en={guesses === 1 ? "behavior is left to a guess" : "behaviors are left to a guess"} ja="個の動作が、推測まかせ" />
        </div>
      </div>

      <div className="casepic-key" aria-hidden>
        <span>
          <i />
          <T en="already booked" ja="予約ずみ" />
        </span>
        <span>
          <i className="new" />
          <T en="new request" ja="新しい予約" />
        </span>
        <span>
          <T en="9:00 to 12:00, rooms A and B" ja="9:00〜12:00、部屋AとB" />
        </span>
      </div>
      <ul className="ctx-behaviors">
        {behaviors.map((b) => (
          <BehaviorRow key={b.id} {...b} />
        ))}
      </ul>
    </div>
  );
}
