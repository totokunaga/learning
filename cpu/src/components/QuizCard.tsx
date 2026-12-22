import { useState } from "react";
import { motion } from "motion/react";
import type { Quiz } from "../lessons/types";

export function QuizCard({ quiz }: { quiz: Quiz }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === quiz.answer;

  return (
    <section className="quiz">
      <h2>🧩 Quick check</h2>
      <p className="quiz-q">{quiz.question}</p>
      <div className="quiz-choices">
        {quiz.choices.map((c, i) => {
          const state = picked === null ? "" : i === quiz.answer ? "right" : i === picked ? "wrong" : "dim";
          return (
            <motion.button
              key={c}
              className={`quiz-choice ${state}`}
              onClick={() => setPicked(i)}
              whileTap={{ scale: 0.97 }}
              animate={state === "wrong" ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
            >
              {c}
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
          {correct ? "✅ Correct! " : "Not quite. "}
          {quiz.explanation}
        </motion.p>
      )}
    </section>
  );
}
