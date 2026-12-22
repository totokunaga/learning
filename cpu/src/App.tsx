import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { lessons } from "./lessons";
import { QuizCard } from "./components/QuizCard";

function indexFromHash(): number {
  const id = window.location.hash.slice(1);
  const i = lessons.findIndex((l) => l.id === id);
  return i < 0 ? 0 : i;
}

export default function App() {
  const [index, setIndex] = useState(indexFromHash);
  const lesson = lessons[index]!;

  useEffect(() => {
    const onHash = () => setIndex(indexFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (window.location.hash.slice(1) !== lesson.id) window.location.hash = lesson.id;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [lesson.id]);

  const go = (i: number) => setIndex(Math.max(0, Math.min(lessons.length - 1, i)));

  return (
    <div className="app">
      <nav className="rail" aria-label="Lessons">
        <div className="brand">
          <span className="brand-chip" aria-hidden>
            ▦
          </span>
          Inside the CPU
        </div>
        <ol>
          {lessons.map((l, i) => (
            <li key={l.id}>
              <button
                className={i === index ? "rail-item active" : "rail-item"}
                onClick={() => go(i)}
                aria-current={i === index ? "page" : undefined}
              >
                <span className="rail-num">{i + 1}</span>
                <span className="rail-icon" aria-hidden>
                  {l.icon}
                </span>
                <span className="rail-title">{l.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="progress" aria-hidden>
          <motion.div
            className="progress-fill"
            animate={{ width: `${((index + 1) / lessons.length) * 100}%` }}
          />
        </div>
      </nav>

      <main className="content">
        <AnimatePresence mode="wait">
          <motion.article
            key={lesson.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <header className="lesson-header">
              <div className="lesson-kicker">
                Lesson {index + 1} of {lessons.length}
              </div>
              <h1>
                <span aria-hidden>{lesson.icon}</span> {lesson.title}
              </h1>
              <p className="lesson-tagline">{lesson.tagline}</p>
            </header>
            <lesson.Body />
            <QuizCard key={lesson.id} quiz={lesson.quiz} />
          </motion.article>
        </AnimatePresence>

        <footer className="pager">
          <button className="btn" onClick={() => go(index - 1)} disabled={index === 0}>
            ← Previous
          </button>
          <button
            className="btn primary"
            onClick={() => go(index + 1)}
            disabled={index === lessons.length - 1}
          >
            {lessons[index + 1] ? `Next: ${lessons[index + 1]!.title} →` : "That was the last lesson"}
          </button>
        </footer>
      </main>
    </div>
  );
}
