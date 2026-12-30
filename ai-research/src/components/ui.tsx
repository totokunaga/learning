import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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

/** Calls `onTick` every `ms` while `running`. Uses the latest callback without resetting the timer. */
export function useTicker(running: boolean, ms: number, onTick: () => void) {
  const cb = useRef(onTick);
  cb.current = onTick;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => cb.current(), ms);
    return () => window.clearInterval(id);
  }, [running, ms]);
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

/** Shows `children` in a box sized for the largest of `all`, so the layout never moves when the text changes. */
export function Steady({ all, children }: { all: readonly ReactNode[]; children: ReactNode }) {
  return (
    <span className="steady">
      {all.map((v, i) => (
        <span key={i} className="steady-ghost" aria-hidden>
          {v}
        </span>
      ))}
      <span>{children}</span>
    </span>
  );
}

/** Every word this page explains, with its definition. The page adds it by itself, from the glossary. */
export function WordList({ hash }: { hash: string }) {
  const t = useT();
  const words = termsOf(hash);
  const title: Bi = { en: "Words from this sub-lesson", ja: "このサブレッスンで出てきた言葉" };
  if (words.length === 0) return null;
  return (
    <section className="key-terms" aria-label={t(title)}>
      <div className="key-terms-title">{t(title)}</div>
      <dl>
        {words.map((w) => (
          <div key={w.id} className="key-term">
            <dt>{t(w.term)}</dt>
            <dd>{t(w.def)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
