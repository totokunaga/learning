import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { lessons } from "./lessons";
import { QuizCard } from "./components/QuizCard";
import { EraRibbon } from "./components/EraRibbon";
import { formatEra } from "./lessons/era";
import { LANGS, T, useLang, useSetLang, useT, type Lang } from "./i18n";

const LANG_LABEL: Record<Lang, string> = { en: "English", ja: "日本語" };

function LangSwitch() {
  const lang = useLang();
  const setLang = useSetLang();
  return (
    <div className="lang-switch" role="radiogroup" aria-label="Language / 言語">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={l === lang}
          lang={l}
          className={l === lang ? "lang-option active" : "lang-option"}
          onClick={() => setLang(l)}
        >
          {l === lang && <motion.span layoutId="lang-pill" className="lang-pill" />}
          <span className="lang-label">{LANG_LABEL[l]}</span>
        </button>
      ))}
    </div>
  );
}

function indexFromHash(): number {
  const id = window.location.hash.slice(1);
  const i = lessons.findIndex((l) => l.id === id);
  return i < 0 ? 0 : i;
}

export default function App() {
  const [index, setIndex] = useState(indexFromHash);
  const lesson = lessons[index]!;
  const t = useT();
  const lang = useLang();
  const next = lessons[index + 1];

  useEffect(() => {
    document.title = { en: "France, from Gaul to the Revolution", ja: "フランスの歴史 ガリアから革命まで" }[lang];
  }, [lang]);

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
      <nav className="rail" aria-label={t({ en: "Lessons", ja: "レッスン一覧" })}>
        <div className="brand">
          <span className="brand-chip" aria-hidden>
            ⚜
          </span>
          <T en="France, from Gaul to the Revolution" ja="フランスの歴史 ガリアから革命まで" />
        </div>
        <LangSwitch />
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
                <span className="rail-title">{t(l.title)}</span>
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
        <EraRibbon eras={lessons.map((l) => l.era)} titles={lessons.map((l) => l.title)} current={index} onPick={go} />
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
                <T en={`Lesson ${index + 1} of ${lessons.length}`} ja={`レッスン ${index + 1} / ${lessons.length}`} />
                {" · "}
                <span className="lesson-era">{t(formatEra(lesson.era))}</span>
              </div>
              <h1>
                <span aria-hidden>{lesson.icon}</span> {t(lesson.title)}
              </h1>
              <p className="lesson-tagline">{t(lesson.tagline)}</p>
            </header>
            <lesson.Body />
            <QuizCard key={lesson.id} quiz={lesson.quiz} />
          </motion.article>
        </AnimatePresence>

        <footer className="pager">
          <button className="btn" onClick={() => go(index - 1)} disabled={index === 0}>
            <T en="← Previous" ja="← 前へ" />
          </button>
          <button
            className="btn primary"
            onClick={() => go(index + 1)}
            disabled={index === lessons.length - 1}
          >
            {next
              ? t({ en: `Next: ${next.title.en} →`, ja: `次へ: ${next.title.ja} →` })
              : t({ en: "That was the last lesson", ja: "これで全レッスン終了です" })}
          </button>
        </footer>
      </main>
    </div>
  );
}
