import { Suspense, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { entries, lessons } from "./courses";
import { GlossaryPage } from "./components/GlossaryPage";
import { WordList } from "./components/ui";
import { InterviewCard } from "./components/InterviewCard";
import { ReadingList } from "./components/ReadingList";
import { LANGS, T, useLang, useSetLang, useT, type Bi, type Lang } from "./i18n";
import { THEMES, useTheme, type Theme } from "./theme";

const LANG_LABEL: Record<Lang, string> = { en: "English", ja: "日本語" };
const THEME_ICON: Record<Theme, string> = { dark: "☾", light: "☀" };
const THEME_LABEL: Record<Theme, Bi> = { dark: { en: "Dark", ja: "ダーク" }, light: { en: "Light", ja: "ライト" } };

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

/** Every page has a hash. The glossary is the one page outside the deck. */
const GLOSSARY_HASH = "glossary";

function pageFromHash(): string {
  const id = window.location.hash.slice(1);
  return id === GLOSSARY_HASH || entries.some((e) => e.hash === id) ? id : entries[0]!.hash;
}

export default function App() {
  const [hash, setHash] = useState(pageFromHash);
  const index = entries.findIndex((e) => e.hash === hash);
  const entry = entries[index];
  const t = useT();
  const lang = useLang();
  const setLang = useSetLang();
  const [theme, setTheme] = useTheme();
  const next = entries[index + 1];
  const reduceMotion = useReducedMotion();

  // Entering a phase opens it. Every other open or closed phase stays as the student left it.
  const phase = entry?.lesson.id;
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(phase ? [phase] : []));
  const [openFor, setOpenFor] = useState(phase);
  if (openFor !== phase) {
    setOpenFor(phase);
    if (phase) setOpen((s) => new Set(s).add(phase));
  }
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });
  /** On a narrow screen the list of pages stays folded until the student asks for it. */
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.title = { en: "Zero to AI Researcher", ja: "ゼロからAI研究者へ" }[lang];
  }, [lang]);

  useEffect(() => {
    const onHash = () => setHash(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (window.location.hash.slice(1) !== hash) window.location.hash = hash;
    window.scrollTo({ top: 0 });
  }, [hash]);

  const go = (to: string) => {
    setMenu(false);
    setHash(to);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <nav className={menu ? "rail menu-open" : "rail"} aria-label={t({ en: "Contents", ja: "目次" })}>
          <div className="brand">
            <span className="brand-chip" aria-hidden>
              ∇
            </span>
            <T en="Zero to AI Researcher" ja="ゼロからAI研究者へ" />
            <button type="button" className="btn rail-menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <T en="Contents" ja="目次" />
            </button>
          </div>
          {lessons.map((l, p) => {
            const isOpen = open.has(l.id);
            return (
              <section key={l.id} className="rail-body" aria-label={t(l.title)}>
                <h2 className="rail-course">
                  <button type="button" aria-expanded={isOpen} aria-controls={`rail-${l.id}`} onClick={() => toggle(l.id)}>
                    <span className="rail-chevron" aria-hidden>
                      ›
                    </span>
                    <span className="rail-course-title">
                      {p + 1}. {t(l.title)}
                    </span>
                    <span className="rail-count">{l.subs.length}</span>
                  </button>
                </h2>
                <div id={`rail-${l.id}`}>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ol
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
                      >
                        {entries
                          .filter((e) => e.lesson === l)
                          .map((e) => (
                            <li key={e.hash}>
                              <button
                                className={e === entry ? "rail-item active" : "rail-item"}
                                onClick={() => go(e.hash)}
                                aria-current={e === entry ? "page" : undefined}
                              >
                                <span className="rail-num">
                                  {e.phase}.{e.n}
                                </span>
                                <span className="rail-icon" aria-hidden>
                                  {e.sub.icon}
                                </span>
                                <span className="rail-title">{t(e.sub.title)}</span>
                              </button>
                            </li>
                          ))}
                      </motion.ol>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            );
          })}
          <button
            type="button"
            className={entry ? "rail-item rail-body" : "rail-item rail-body active"}
            aria-current={entry ? undefined : "page"}
            onClick={() => go(GLOSSARY_HASH)}
          >
            <span className="rail-icon" aria-hidden>
              📖
            </span>
            <span className="rail-title">
              <T en="Glossary" ja="用語集" />
            </span>
          </button>
          <div className="progress" aria-hidden>
            <motion.div className="progress-fill" animate={{ width: `${((index + 1) / entries.length) * 100}%` }} />
          </div>
        </nav>

        <main className="content">
          <AnimatePresence mode="wait">
            <motion.article
              key={hash}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {entry ? (
                <>
                  <header className="lesson-header">
                    <div className="lesson-kicker">
                      <T en={`Phase ${entry.phase}`} ja={`フェーズ${entry.phase}`} /> · {t(entry.lesson.title)} · {entry.phase}.{entry.n}
                    </div>
                    <h1>
                      <span aria-hidden>{entry.sub.icon}</span> {t(entry.sub.title)}
                    </h1>
                    <p className="lesson-tagline">{t(entry.sub.tagline)}</p>
                  </header>
                  <Suspense fallback={<div className="lesson-loading" />}>
                    <entry.sub.Body />
                    <WordList hash={hash} />
                    <InterviewCard id={hash} interview={entry.sub.interview} />
                    {entry.sub.reading && <ReadingList reading={entry.sub.reading} />}
                  </Suspense>
                </>
              ) : (
                <GlossaryPage />
              )}
            </motion.article>
          </AnimatePresence>

          {entry && (
            <footer className="pager">
              <button className="btn" onClick={() => go(entries[index - 1]!.hash)} disabled={index === 0}>
                <T en="← Previous" ja="← 前へ" />
              </button>
              <button className="btn primary" onClick={() => next && go(next.hash)} disabled={!next}>
                {next
                  ? t({ en: `Next: ${next.sub.title.en} →`, ja: `次へ：${next.sub.title.ja} →` })
                  : t({ en: "This is the last page", ja: "これが最後のページです" })}
              </button>
            </footer>
          )}
        </main>

        <div className="settings">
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
