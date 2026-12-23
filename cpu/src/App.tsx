import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { lessons } from "./lessons";
import { pages } from "./lessons/pages";
import type { Lesson } from "./lessons/types";
import { QuizCard } from "./components/QuizCard";
import { LANGS, T, useLang, useSetLang, useT, type Bi, type Lang } from "./i18n";
import { THEMES, useTheme, type Theme } from "./theme";

const LANG_LABEL: Record<Lang, string> = { en: "English", ja: "日本語" };
const THEME_LABEL: Record<Theme, Bi> = { dark: { en: "☾ Dark", ja: "☾ ダーク" }, light: { en: "☀ Light", ja: "☀ ライト" } };

function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
  render,
}: {
  options: readonly V[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  render: (v: V) => ReactNode;
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      <motion.span
        className="seg-pill"
        aria-hidden
        initial={false}
        animate={{ x: `calc(${options.indexOf(value)} * (100% + 2px))` }}
        transition={{ type: "spring", stiffness: 500, damping: 38 }}
      />
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={o === value}
          className={o === value ? "seg-option active" : "seg-option"}
          onClick={() => onChange(o)}
        >
          {render(o)}
        </button>
      ))}
    </div>
  );
}

function indexFromHash(): number {
  const id = window.location.hash.slice(1);
  const i = pages.findIndex((p) => p.id === id);
  return i < 0 ? 0 : i;
}

export default function App() {
  const [index, setIndex] = useState(indexFromHash);
  const page = pages[index]!;
  const lesson: Lesson | undefined = lessons[index];
  const t = useT();
  const lang = useLang();
  const setLang = useSetLang();
  const [theme, setTheme] = useTheme();
  const next = pages[index + 1];

  useEffect(() => {
    document.title = { en: "Inside the CPU", ja: "CPUのしくみ" }[lang];
  }, [lang]);

  useEffect(() => {
    const onHash = () => setIndex(indexFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (window.location.hash.slice(1) !== page.id) window.location.hash = page.id;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page.id]);

  const go = (i: number) => setIndex(Math.max(0, Math.min(pages.length - 1, i)));

  return (
    <div className="app">
      <nav className="rail" aria-label={t({ en: "Lessons", ja: "レッスン一覧" })}>
        <div className="brand">
          <span className="brand-chip" aria-hidden>
            ▦
          </span>
          <T en="Inside the CPU" ja="CPUのしくみ" />
        </div>
        <ol>
          {pages.map((p, i) => (
            <li key={p.id}>
              <button
                className={i === index ? "rail-item active" : "rail-item"}
                onClick={() => go(i)}
                aria-current={i === index ? "page" : undefined}
              >
                <span className="rail-num">{i < lessons.length ? i + 1 : "★"}</span>
                <span className="rail-icon" aria-hidden>
                  {p.icon}
                </span>
                <span className="rail-title">{t(p.title)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="rail-settings">
          <Segmented
            options={LANGS}
            value={lang}
            onChange={setLang}
            label="Language / 言語"
            render={(l) => (
              <span className="seg-label" lang={l}>
                {LANG_LABEL[l]}
              </span>
            )}
          />
          <Segmented
            options={THEMES}
            value={theme}
            onChange={setTheme}
            label={t({ en: "Color theme", ja: "配色" })}
            render={(th) => <span className="seg-label">{t(THEME_LABEL[th])}</span>}
          />
        </div>
        <div className="progress" aria-hidden>
          <motion.div
            className="progress-fill"
            animate={{ width: `${((index + 1) / pages.length) * 100}%` }}
          />
        </div>
      </nav>

      <main className="content">
        <AnimatePresence mode="wait">
          <motion.article
            key={page.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <header className="lesson-header">
              <div className="lesson-kicker">
                {lesson ? (
                  <T en={`Lesson ${index + 1} of ${lessons.length}`} ja={`レッスン ${index + 1} / ${lessons.length}`} />
                ) : next ? (
                  <T
                    en={`Challenge ${index - lessons.length + 1} of ${pages.length - lessons.length}`}
                    ja={`チャレンジ ${index - lessons.length + 1} / ${pages.length - lessons.length}`}
                  />
                ) : (
                  <T en="Final challenge" ja="最終チャレンジ" />
                )}
              </div>
              <h1>
                <span aria-hidden>{page.icon}</span> {t(page.title)}
              </h1>
              <p className="lesson-tagline">{t(page.tagline)}</p>
            </header>
            <page.Body />
            {lesson && <QuizCard key={lesson.id} quiz={lesson.quiz} />}
          </motion.article>
        </AnimatePresence>

        <footer className="pager">
          <button className="btn" onClick={() => go(index - 1)} disabled={index === 0}>
            <T en="← Previous" ja="← 前へ" />
          </button>
          <button
            className="btn primary"
            onClick={() => go(index + 1)}
            disabled={index === pages.length - 1}
          >
            {next
              ? t({ en: `Next: ${next.title.en} →`, ja: `次へ：${next.title.ja} →` })
              : t({ en: "This is the last page", ja: "これが最後のページです" })}
          </button>
        </footer>
      </main>
    </div>
  );
}
