import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { GLOSSARY, termsOf, type TermId } from "../glossary";
import { useT, type Bi } from "../i18n";

export function Stage({ title, children, hint }: { title: Bi; children: ReactNode; hint?: Bi }) {
  const t = useT();
  return (
    <section className="stage">
      <div className="stage-title">{t(title)}</div>
      {hint && (
        <p className="stage-hint">
          <span className="stage-hint-label">{t({ en: "Try it", ja: "やってみよう" })}</span> {t(hint)}
        </p>
      )}
      {children}
    </section>
  );
}

export function Callout({ kind = "idea", children }: { kind?: "idea" | "fact" | "analogy"; children: ReactNode }) {
  const icon = { idea: "💡", fact: "🤯", analogy: "🔍" }[kind];
  return (
    <aside className={`callout ${kind}`}>
      <span className="callout-icon" aria-hidden>
        {icon}
      </span>
      <div>{children}</div>
    </aside>
  );
}

/** A word with its short definition in a pop-up on hover, focus, or tap: `<Term id="vector">vectors</Term>`. */
export function Term({ id, children }: { id: TermId; children: ReactNode }) {
  const t = useT();
  const tipId = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ dx: 0, below: false });

  useLayoutEffect(() => {
    if (!open || !tip.current) return setPlace({ dx: 0, below: false });
    const r = tip.current.getBoundingClientRect();
    const right = document.documentElement.clientWidth - 8;
    setPlace({ dx: r.left < 8 ? 8 - r.left : r.right > right ? right - r.right : 0, below: r.top < 8 });
  }, [open]);

  return (
    <span
      className="term"
      tabIndex={0}
      aria-describedby={open ? tipId : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen((o) => !o)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      {children}
      {open && (
        <span
          ref={tip}
          id={tipId}
          role="tooltip"
          className={place.below ? "term-tip below" : "term-tip"}
          style={{ translate: `calc(-50% + ${place.dx}px) 0` }}
        >
          <b>{t(GLOSSARY[id].term)}</b> {t(GLOSSARY[id].def)}
        </span>
      )}
    </span>
  );
}

/** Every term this page explains, with its definition. App adds it after each page, from the glossary. */
export function WordList({ hash }: { hash: string }) {
  const t = useT();
  const words = termsOf(hash);
  const title: Bi = { en: "Terms on this page", ja: "このページで出てきた用語" };
  if (words.length === 0) return null;
  return (
    <section className="key-terms" aria-label={t(title)}>
      <div className="key-terms-title">{t(title)}</div>
      <Definitions words={words} />
    </section>
  );
}

/** Terms with their definitions, for the end of a page and for the glossary. */
export function Definitions({ words }: { words: ReturnType<typeof termsOf> }) {
  const t = useT();
  return (
    <dl>
      {words.map((w) => (
        <div key={w.id} className="key-term">
          <dt>{t(w.term)}</dt>
          <dd>{t(w.def)}</dd>
        </div>
      ))}
    </dl>
  );
}
