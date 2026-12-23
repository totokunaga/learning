import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { useT, type Bi } from "../../../i18n";
import "../Layout.css";

/** A numbered C listing. `active` highlights one line; `struck` dims lines the program no longer has. */
export function CodeListing({
  lines,
  label,
  active = null,
  struck,
  render,
}: {
  lines: readonly string[];
  label: Bi;
  active?: number | null;
  struck?: ReadonlySet<number>;
  render?: (line: number) => ReactNode;
}) {
  const t = useT();
  const marker = useId();
  return (
    <pre className="layout-code" aria-label={t(label)}>
      <code>
        {lines.map((text, i) => (
          <div key={i} className={struck?.has(i) ? "layout-code-line struck" : "layout-code-line"}>
            {i === active && (
              <motion.span layoutId={marker} className="layout-code-hl" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
            )}
            <span className="layout-code-num">{i + 1}</span>
            <span className="layout-code-text">{render ? render(i) : text || " "}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}
