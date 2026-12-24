import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { courses, entries } from "./courses";
import { InterviewCard } from "./components/InterviewCard";
import { LANGS, pick, T, useLang, useSetLang, useT, type Bi, type Lang } from "./i18n";
import { THEMES, useTheme, type Theme } from "./theme";

/** Short codes on the switch, and each language's own name for screen readers. */
const LANG_LABEL: Record<Lang, string> = { en: "en", ja: "jp", fr: "fr" };
const LANG_NAME: Record<Lang, string> = { en: "English", ja: "日本語", fr: "Français" };
/** Shown on a course that has no text in the chosen language. Only French can be missing. */
const UNTRANSLATED: Partial<Record<Lang, string>> = {
  fr: "Ce cours n’est pas encore traduit en français. Il s’affiche donc en anglais.",
};
const THEME_ICON: Record<Theme, string> = { dark: "☾", light: "☀" };
const THEME_LABEL: Record<Theme, Bi> = { dark: { en: "Dark", ja: "ダーク", fr: "Sombre" }, light: { en: "Light", ja: "ライト", fr: "Clair" } };

function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
  render,
  optionLabel,
}: {
  options: readonly V[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  render: (v: V) => ReactNode;
  /** The accessible name of an option whose visible label is only an icon. */
  optionLabel?: (v: V) => string;
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ "--n": options.length } as CSSProperties}>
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
          aria-label={optionLabel?.(o)}
          title={optionLabel?.(o)}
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
  const i = entries.findIndex((e) => e.hash === id);
  return i < 0 ? 0 : i;
}

export default function App() {
  const [index, setIndex] = useState(indexFromHash);
  const entry = entries[index]!;
  const { page, place, course } = entry;
  const t = useT();
  const lang = useLang();
  const setLang = useSetLang();
  const [theme, setTheme] = useTheme();
  const next = entries[index + 1]?.page;
  const reduceMotion = useReducedMotion();

  // Entering a course opens it. Every other open or closed course stays as the student left it.
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([course.id]));
  const [openFor, setOpenFor] = useState(course.id);
  if (openFor !== course.id) {
    setOpenFor(course.id);
    setOpen((s) => new Set(s).add(course.id));
  }
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  useEffect(() => {
    document.title = pick({ en: "Inside the Computer", ja: "コンピュータのしくみ", fr: "Au cœur de l’ordinateur" }, lang);
  }, [lang]);

  useEffect(() => {
    const onHash = () => setIndex(indexFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (window.location.hash.slice(1) !== entry.hash) window.location.hash = entry.hash;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [entry.hash]);

  const go = (i: number) => setIndex(Math.max(0, Math.min(entries.length - 1, i)));

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <nav className="rail" aria-label={t({ en: "Lessons", ja: "レッスン一覧", fr: "Leçons" })}>
          <div className="brand">
            <span className="brand-chip" aria-hidden>
              ▦
            </span>
            <T en="Inside the Computer" ja="コンピュータのしくみ" fr="Au cœur de l’ordinateur" />
          </div>
          {courses.map((c) => {
            const isOpen = courses.length === 1 || open.has(c.id);
            const pages = c.lessons.length + c.challenges.length;
            return (
              <section key={c.id} aria-label={t(c.title)}>
                {courses.length > 1 && (
                  <h2 className="rail-course">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`rail-${c.id}`}
                      onClick={() => toggle(c.id)}
                    >
                      <span className="rail-chevron" aria-hidden>
                        ›
                      </span>
                      <span className="rail-course-title">{t(c.title)}</span>
                      <span className="rail-count">{t({ en: `${pages} pages`, ja: `${pages}ページ`, fr: `${pages} pages` })}</span>
                    </button>
                  </h2>
                )}
                <div id={`rail-${c.id}`}>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ol
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
                      >
                        {entries.map((e, i) =>
                          e.course === c ? (
                            <li key={e.hash}>
                              <button
                                className={i === index ? "rail-item active" : "rail-item"}
                                onClick={() => go(i)}
                                aria-current={i === index ? "page" : undefined}
                              >
                                <span className="rail-num">{e.place.kind === "lesson" ? e.place.n : "★"}</span>
                                <span className="rail-icon" aria-hidden>
                                  {e.page.icon}
                                </span>
                                <span className="rail-title">{t(e.page.title)}</span>
                              </button>
                            </li>
                          ) : null,
                        )}
                      </motion.ol>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            );
          })}
          <div className="progress" aria-hidden>
            <motion.div className="progress-fill" animate={{ width: `${((index + 1) / entries.length) * 100}%` }} />
          </div>
        </nav>

        <main className="content">
          <AnimatePresence mode="wait">
            <motion.article
              key={entry.hash}
              lang={course.langs.includes(lang) ? lang : "en"}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <header className="lesson-header">
                <div className="lesson-kicker">
                  {courses.length > 1 && <>{t(course.title)} · </>}
                  {place.kind === "lesson" ? (
                    <T en={`Lesson ${place.n} of ${place.of}`} ja={`レッスン ${place.n} / ${place.of}`} fr={`Leçon ${place.n} sur ${place.of}`} />
                  ) : (
                    <T en={`Challenge ${place.n} of ${place.of}`} ja={`チャレンジ ${place.n} / ${place.of}`} fr={`Défi ${place.n} sur ${place.of}`} />
                  )}
                </div>
                <h1>
                  <span aria-hidden>{page.icon}</span> {t(page.title)}
                </h1>
                <p className="lesson-tagline">{t(page.tagline)}</p>
              </header>
              {!course.langs.includes(lang) && (
                <p className="lang-note" lang={lang}>
                  {UNTRANSLATED[lang]}
                </p>
              )}
              <page.Body />
              {entry.interview && <InterviewCard key={entry.hash} id={entry.hash} interview={entry.interview} />}
            </motion.article>
          </AnimatePresence>

          <footer className="pager">
            <button className="btn" onClick={() => go(index - 1)} disabled={index === 0}>
              <T en="← Previous" ja="← 前へ" fr="← Précédent" />
            </button>
            <button className="btn primary" onClick={() => go(index + 1)} disabled={index === entries.length - 1}>
              {next
                ? t({ en: `Next: ${next.title.en} →`, ja: `次へ：${next.title.ja} →`, fr: `Suivant : ${pick(next.title, "fr")} →` })
                : t({ en: "This is the last page", ja: "これが最後のページです", fr: "C’est la dernière page" })}
            </button>
          </footer>
        </main>

        <div className="settings">
          <Segmented
            options={LANGS}
            value={lang}
            onChange={setLang}
            label="Language / 言語 / Langue"
            render={(l) => (
              <span className="seg-label" lang={l}>
                {LANG_LABEL[l]}
              </span>
            )}
            optionLabel={(l) => LANG_NAME[l]}
          />
          <Segmented
            options={THEMES}
            value={theme}
            onChange={setTheme}
            label={t({ en: "Color theme", ja: "配色", fr: "Thème de couleurs" })}
            render={(th) => (
              <span className="seg-label" aria-hidden>
                {THEME_ICON[th]}
              </span>
            )}
            optionLabel={(th) => t(THEME_LABEL[th])}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
