import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Interview, InterviewQuestion, Track } from "../courses/types";
import { T, useT, type Bi } from "../i18n";

const TRACK: Record<Track, Bi> = {
  hardware: { en: "Hardware engineer", ja: "ハードウェアエンジニア", fr: "Ingénieur matériel" },
  software: { en: "Software engineer", ja: "ソフトウェアエンジニア", fr: "Ingénieur logiciel" },
};

export function InterviewCard({ id, interview }: { id: string; interview: Interview }) {
  return (
    <section className="interview">
      <h2>
        <T en="Interview questions" ja="面接で聞かれる質問" fr="Questions d’entretien" />
      </h2>
      <p className="interview-lead">
        <T
          en="Engineers get asked questions like these in job interviews. Answer in your own words first, then open the model answer and compare."
          ja="エンジニアの採用面接では、このような質問がよく出ます。まず自分の言葉で答えてから、模範解答を開いて比べてみましょう。"
          fr="Les ingénieurs entendent ce genre de questions en entretien d’embauche. Répondez d’abord avec vos propres mots, puis ouvrez la réponse modèle pour comparer."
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
      <div className="interview-tracks">
        {q.tracks.map((track) => (
          <span key={track} className={`interview-track ${track}`}>
            {t(TRACK[track])}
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
        aria-label={t({ en: `Your answer to question ${n}`, ja: `質問${n}へのあなたの答え`, fr: `Votre réponse à la question ${n}` })}
        placeholder={t({ en: "Write your answer here", ja: "ここに自分の答えを書きましょう", fr: "Écrivez votre réponse ici" })}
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
        {open ? t({ en: "Hide the model answer", ja: "模範解答を閉じる", fr: "Masquer la réponse modèle" }) : t({ en: "Show the model answer", ja: "模範解答を見る", fr: "Voir la réponse modèle" })}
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
