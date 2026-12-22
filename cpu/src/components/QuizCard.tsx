import { useState } from "react";
import { motion } from "motion/react";
import type { Quiz } from "../lessons/types";
import { T, useT } from "../i18n";

export function QuizCard({ quiz }: { quiz: Quiz }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === quiz.answer;
  const t = useT();

  return (
    <section className="quiz">
      <h2>
        <T en="Quick check" ja="理解度チェック" />
      </h2>
      <p className="quiz-q">{t(quiz.question)}</p>
      <div className="quiz-choices">
        {quiz.choices.map((c, i) => {
          const state = picked === null ? "" : i === quiz.answer ? "right" : i === picked ? "wrong" : "dim";
          return (
            <motion.button
              key={i}
              className={`quiz-choice ${state}`}
              onClick={() => setPicked(i)}
              whileTap={{ scale: 0.97 }}
              animate={state === "wrong" ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
            >
              {t(c)}
            </motion.button>
          );
        })}
      </div>
      {picked !== null && (
        <motion.p
          className={correct ? "quiz-feedback right" : "quiz-feedback wrong"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {correct ? t({ en: "✅ Correct! ", ja: "✅ 正解！ " }) : t({ en: "Not quite. ", ja: "おしい！ " })}
          {t(quiz.explanation)}
        </motion.p>
      )}
    </section>
  );
}
