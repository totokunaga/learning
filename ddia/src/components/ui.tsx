import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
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

export function BitSwitch({ value, onToggle, label }: { value: boolean; onToggle?: () => void; label?: string }) {
  return (
    <motion.button
      type="button"
      className={value ? "bit on" : "bit"}
      onClick={onToggle}
      disabled={!onToggle}
      whileTap={onToggle ? { scale: 0.9 } : undefined}
      aria-pressed={value}
      aria-label={label ? `${label} = ${value ? 1 : 0}` : undefined}
    >
      {label && <span className="bit-label">{label}</span>}
      <span className="bit-value">{value ? 1 : 0}</span>
    </motion.button>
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

/** A word with its definition in a pop-up on hover, focus, or tap: `<Term def={GLOSSARY.selector}>selector</Term>`. */
export function Term({ def, children }: { def: Bi; children: ReactNode }) {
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
          {t(def)}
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

export type KeyTerm = { term: Bi; def: Bi<ReactNode> };

/** The lesson's new words and what each one means. Put it right after the prose that introduces them. */
export function KeyTerms({ terms }: { terms: readonly KeyTerm[] }) {
  const t = useT();
  return (
    <section className="key-terms" aria-label={t({ en: "Key terms", ja: "キーワード" })}>
      <div className="key-terms-title">{t({ en: "Key terms", ja: "キーワード" })}</div>
      <dl>
        {terms.map((k) => (
          <div key={k.term.en} className="key-term">
            <dt>{t(k.term)}</dt>
            <dd>{t(k.def)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export type Metric = {
  name: Bi;
  /** How to compute or read it, such as a formula or the tool that reports it. */
  how: Bi<ReactNode>;
  /** A real value with its source, such as "Google search: p99 under 200 ms". */
  example: Bi<ReactNode>;
};

/** How to put a number on the lesson's idea. One row per metric. */
export function Metrics({ rows }: { rows: readonly Metric[] }) {
  const t = useT();
  return (
    <section className="metrics" aria-label={t({ en: "How to measure it", ja: "測り方" })}>
      <div className="metrics-title">{t({ en: "How to measure it", ja: "測り方" })}</div>
      {rows.map((m) => (
        <div key={m.name.en} className="metric">
          <div className="metric-name">{t(m.name)}</div>
          <div className="metric-how">{t(m.how)}</div>
          <div className="metric-example">
            <span className="metric-key">{t({ en: "Example", ja: "例" })}</span> {t(m.example)}
          </div>
        </div>
      ))}
    </section>
  );
}
