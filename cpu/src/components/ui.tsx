import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useT, type Bi } from "../i18n";

export function Stage({ title, children, hint }: { title: Bi; children: ReactNode; hint?: Bi }) {
  const t = useT();
  return (
    <section className="stage">
      <div className="stage-title">{t(title)}</div>
      {children}
      {hint && <p className="stage-hint">👆 {t(hint)}</p>}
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
