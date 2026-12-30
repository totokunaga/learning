import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Interview, InterviewQuestion } from "../courses/types";
import { T, useT } from "../i18n";
import { DiagramView } from "./diagram/DiagramView";

/** Drafts survive leaving the page, so a student can come back to an answer. */
function useDraft(key: string) {
  const [text, setText] = useState(() => localStorage.getItem(key) ?? "");
  const save = (next: string) => {
    setText(next);
    if (next) localStorage.setItem(key, next);
    else localStorage.removeItem(key);
  };
  return [text, save] as const;
}

function Question({ q, n, draftKey }: { q: InterviewQuestion; n: number; draftKey: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useDraft(draftKey);
  const answerId = useId();

  return (
    <li className="interview-item">
      <p className="interview-q">
        <span className="interview-n">Q{n}.</span> {t(q.question)}
      </p>
      <textarea
        className="interview-draft"
        rows={4}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={t({ en: "Write your answer here", ja: "ここに答えを書いてみましょう" })}
        aria-label={t({ en: `Your answer to question ${n}`, ja: `問題${n}の自分の答え` })}
      />
      <button className="btn interview-toggle" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen(!open)}>
        {open ? <T en="Hide model answer" ja="模範解答を隠す" /> : <T en="Show model answer" ja="模範解答を見る" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={answerId}
            className="interview-answer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p className="interview-answer-label">
              <T en="A strong answer covers" ja="よい答えに含めたいポイント" />
            </p>
            {q.diagram && <DiagramView diagram={q.diagram} />}
            <ul>
              {q.points.map((p, i) => (
                <li key={i}>
                  {t(p)}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function InterviewCard({ interview, hash }: { interview: Interview; hash: string }) {
  return (
    <section className="interview">
      <h2>
        <T en="Interview practice" ja="面接の練習" />
      </h2>
      <p className="interview-intro">
        <T
          en="These questions are like the ones asked when a team hires someone to work with coding agents. Answer each one in your own words, as you would to an interviewer, and then open the model answer to compare."
          ja="コーディングエージェントを使うチームの採用面接で聞かれそうな問題です。まず、面接官に説明するつもりで、自分の言葉で答えてみましょう。そのあとで模範解答を開き、自分の答えと比べてみてください。"
        />
      </p>
      <ol className="interview-list">
        {interview.map((q, i) => (
          <Question key={i} q={q} n={i + 1} draftKey={`interview:${hash}:${i}`} />
        ))}
      </ol>
    </section>
  );
}
