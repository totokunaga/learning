import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { ActorIcon, Actors } from "../what/actors";
import { personSteps, SIDES, STEPS, type Artifact, type Side } from "./steps";

const SIDE_NAME: Readonly<Record<Side, Bi>> = {
  traditional: { en: "Traditional", ja: "従来の開発" },
  factory: { en: "Factory", ja: "ファクトリー" },
};

function Paper({ a }: { a: Artifact }) {
  const t = useT();
  return (
    <div className={`cmp-paper ${a.kind}`}>
      <div className="cmp-paper-title">{t(a.title)}</div>
      {a.kind === "note" && (
        <ul>
          {a.lines.map((l) => (
            <li key={l.en}>{t(l)}</li>
          ))}
        </ul>
      )}
      {a.kind === "code" && (
        <>
          <pre className="mono">{a.code}</pre>
          <p>{t(a.note)}</p>
        </>
      )}
      {a.kind === "report" && (
        <ul className="cmp-report">
          {a.rows.map((r) => (
            <li key={r.name.en} className={r.pass ? "pass" : "fail"}>
              <span aria-label={t(r.pass ? { en: "passed", ja: "合格" } : { en: "failed", ja: "不合格" })}>{r.pass ? "✓" : "✗"}</span> {t(r.name)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Which of the steps so far had a person in them. */
function Track({ side, upTo }: { side: Side; upTo: number }) {
  const t = useT();
  const people = personSteps(side).filter((n) => n <= upTo + 1).length;
  return (
    <div className="cmp-track">
      <span className="cmp-track-name">{t(SIDE_NAME[side])}</span>
      <span className="cmp-track-cells">
        {STEPS.map((s, i) => (
          <span key={s.id} className={i > upTo ? "cmp-cell" : i === upTo ? "cmp-cell done now" : "cmp-cell done"}>
            {i <= upTo && s.turns[side].by.map((a) => <ActorIcon key={a} actor={a} />)}
          </span>
        ))}
      </span>
      <span className="cmp-track-sum">
        <T en={`People in ${people} ${people === 1 ? "step" : "steps"}`} ja={`人が働く手順：${people}つ`} />
      </span>
    </div>
  );
}

export function SideBySide() {
  const t = useT();
  const [at, setAt] = useState(0);
  const step = STEPS[at]!;
  const last = at === STEPS.length - 1;

  return (
    <div>
      <div className="cmp-steps" role="group" aria-label={t({ en: "Steps", ja: "手順" })}>
        {STEPS.map((s, i) => (
          <button key={s.id} type="button" className={i === at ? "cmp-step on" : "cmp-step"} aria-pressed={i === at} onClick={() => setAt(i)}>
            <span className="cmp-step-n">{i + 1}</span> {t(s.name)}
          </button>
        ))}
      </div>

      <div className="cmp-lanes">
        {SIDES.map((side) => {
          const turn = step.turns[side];
          return (
            <section key={side} className={`cmp-lane ${side}`} aria-label={t(SIDE_NAME[side])}>
              <h3>{t(SIDE_NAME[side])}</h3>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <Actors who={turn.by} />
                  <p className="cmp-does">{t(turn.does)}</p>
                  <Paper a={turn.artifact} />
                </motion.div>
              </AnimatePresence>
            </section>
          );
        })}
      </div>

      <p className="cmp-notice" aria-live="polite">
        {t(step.notice)}
      </p>

      <div className="cmp-tracks">
        {SIDES.map((side) => (
          <Track key={side} side={side} upTo={at} />
        ))}
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => setAt(at - 1)} disabled={at === 0}>
          <T en="Back" ja="戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setAt(last ? 0 : at + 1)}>
          {last ? <T en="Start again" ja="最初から" /> : <T en="Next step" ja="次の手順" />}
        </button>
      </div>
    </div>
  );
}
