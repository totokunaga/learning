import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Interview, InterviewQuestion, Lens } from "../courses/types";
import { T, useT, type Bi } from "../i18n";

const LENS: Record<Lens, Bi> = {
  cause: { en: "Cause and consequence", ja: "原因と結果" },
  change: { en: "Continuity and change", ja: "変化と継続" },
  evidence: { en: "Evidence", ja: "史料の読み方" },
  perspective: { en: "Perspectives", ja: "当時の人々の視点" },
  significance: { en: "Significance", ja: "歴史的な意味" },
  ethics: { en: "Ethical judgment", ja: "倫理的な判断" },
};

export function InterviewCard({ id, interview }: { id: string; interview: Interview }) {
  return (
    <section className="interview">
      <h2>
        <T en="Questions to think about" ja="考えてみよう" />
      </h2>
      <p className="interview-lead">
        <T
          en="Historians argue about questions like these. Answer in your own words first, then open the model answer and compare."
          ja="歴史家のあいだでも議論になる問いです。まず自分の言葉で答えてから、模範解答を開いて比べてみましょう。"
        />
      </p>
      <ol className="interview-list">
        {interview.map((q, i) => (
          <Question key={i} storageKey={`interview:${id}:${i}`} n={i + 1} q={q} />
        ))}
      </ol>
    </section>
  );
}

function Question({ storageKey, n, q }: { storageKey: string; n: number; q: InterviewQuestion }) {
  const t = useT();
  const answerId = useId();
  const [draft, setDraft] = useState(() => localStorage.getItem(storageKey) ?? "");
  const [open, setOpen] = useState(false);

  const write = (value: string) => {
    setDraft(value);
    if (value) localStorage.setItem(storageKey, value);
    else localStorage.removeItem(storageKey);
  };

  return (
    <li className="interview-item">
      <div className="interview-lenses">
        {q.lenses.map((lens) => (
          <span key={lens} className="interview-lens">
            {t(LENS[lens])}
          </span>
        ))}
      </div>
      <p className="interview-q">
        <span className="interview-n">Q{n}.</span> {t(q.question)}
      </p>
      <textarea
        className="interview-draft"
        rows={3}
        value={draft}
        onChange={(e) => write(e.target.value)}
        aria-label={t({ en: `Your answer to question ${n}`, ja: `質問${n}へのあなたの答え` })}
        placeholder={t({ en: "Write your answer here", ja: "ここに自分の答えを書きましょう" })}
      />
      <button
        type="button"
        className="interview-toggle"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden className="interview-chevron">
          {open ? "▾" : "▸"}
        </span>{" "}
        {open ? t({ en: "Hide the model answer", ja: "模範解答を閉じる" }) : t({ en: "Show the model answer", ja: "模範解答を見る" })}
      </button>
      <div id={answerId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className="interview-answer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <p>
                <strong>{t(q.short)}</strong>
              </p>
              {t(q.answer)
                .split("\n\n")
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}
