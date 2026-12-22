import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";

/** A framed area that holds one interactive animation. */
export function Stage({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="stage">
      <div className="stage-title">{title}</div>
      {children}
      {hint && <p className="stage-hint">👆 {hint}</p>}
    </section>
  );
}

/** A highlighted aside: analogy, fun fact, or key idea. */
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

/** A clickable bit: glows when 1. */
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
