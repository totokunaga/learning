import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { SceneFigure } from "../../../components/scene/SceneFigure";
import { FAILURE_SCENES } from "./failures.scene";
import { FAILURE, FAILURES, REPORTS, type FailureId } from "./failures";

const FACTS: readonly { key: "sign" | "cause" | "fix" | "seen"; name: Bi }[] = [
  { key: "sign", name: { en: "Sign", ja: "兆候" } },
  { key: "cause", name: { en: "Cause", ja: "原因" } },
  { key: "fix", name: { en: "Fix", ja: "対策" } },
  { key: "seen", name: { en: "Who has seen it", ja: "実際の報告" } },
];

export function Diagnosis() {
  const t = useT();
  const [at, setAt] = useState(0);
  /** The student's latest pick for each report. */
  const [picks, setPicks] = useState<readonly (FailureId | null)[]>(REPORTS.map(() => null));
  const report = REPORTS[at]!;
  const pick = picks[at] ?? null;
  const solved = pick === report.answer;
  const done = REPORTS.filter((r, i) => picks[i] === r.answer).length;

  return (
    <div className="pit-game">
      <div className="pit-dots" role="group" aria-label={t({ en: "Incident reports", ja: "障害の報告" })}>
        {REPORTS.map((r, i) => {
          const ok = picks[i] === r.answer;
          return (
            <button
              key={r.answer}
              type="button"
              className={`pit-dot${i === at ? " on" : ""}${ok ? " ok" : ""}`}
              aria-current={i === at ? "step" : undefined}
              aria-label={t({ en: `Report ${i + 1}${ok ? ", solved" : ""}`, ja: `報告${i + 1}${ok ? "（正解ずみ）" : ""}` })}
              onClick={() => setAt(i)}
            >
              {ok ? "✓" : i + 1}
            </button>
          );
        })}
        <span className="pit-score">{t({ en: `${done} of ${REPORTS.length} solved`, ja: `${REPORTS.length}件中${done}件正解` })}</span>
      </div>

      <div className="pit-report">
        <div className="pit-report-title">{t({ en: `Incident report ${at + 1}`, ja: `障害の報告 ${at + 1}` })}</div>
        <p>{t(report.text)}</p>
      </div>

      <div className="pit-ask">
        <T en="Which failure is this?" ja="これは、どの失敗でしょう？" />
      </div>
      <div className="pit-options">
        {FAILURES.map((f) => {
          const picked = pick === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={picked}
              className={`pit-option${picked ? (solved ? " right" : " wrong") : ""}`}
              onClick={() => setPicks(picks.map((p, i) => (i === at ? f.id : p)))}
            >
              {t(f.name)}
            </button>
          );
        })}
      </div>

      <div className="pit-answer" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${at}-${pick}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {pick === null && (
              <p className="pit-empty">
                <T en="Pick a failure to see its sign, cause, and fix." ja="失敗を1つ選ぶと、兆候と原因と対策が出てきます。" />
              </p>
            )}
            {pick !== null && !solved && (
              <p className="pit-miss">
                <strong>{t({ en: "Not this one.", ja: "これではありません。" })}</strong>{" "}
                {t({
                  en: `"${FAILURE[pick].name.en}" has a different sign. ${FAILURE[pick].sign.en} Read the report again and look for what went wrong first.`,
                  ja: `「${FAILURE[pick].name.ja}」なら、別の兆候が出るはずです。${FAILURE[pick].sign.ja}報告をもう一度読み、最初に何がまずかったのかを探してみましょう。`,
                })}
              </p>
            )}
            {solved && <SceneFigure scene={FAILURE_SCENES[report.answer]} />}
            {solved && (
              <dl className="pit-card">
                {FACTS.map((x) => (
                  <div key={x.key} className={`pit-fact ${x.key}`}>
                    <dt>{t(x.name)}</dt>
                    <dd>{t(FAILURE[report.answer][x.key])}</dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="controls">
        <button type="button" className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>
          ◀ <T en="Back" ja="もどる" />
        </button>
        <button type="button" className="btn primary" disabled={at === REPORTS.length - 1} onClick={() => setAt(at + 1)}>
          <T en="Next report" ja="次の報告" /> ▶
        </button>
      </div>
    </div>
  );
}
