import { useId, type CSSProperties } from "react";
import { motion } from "motion/react";
import { useT } from "../../../i18n";

const cell: CSSProperties = { padding: "5px 14px", textAlign: "center", fontFamily: "var(--mono)", fontWeight: 700 };

export function TruthTable({
  columns,
  rows,
  outputs,
  active,
  onPick,
}: {
  columns: readonly string[];
  rows: readonly (readonly boolean[])[];
  outputs: number;
  active: number;
  onPick?: (row: number) => void;
}) {
  const t = useT();
  const marker = useId();
  const firstOutput = columns.length - outputs;
  return (
    <table style={{ borderCollapse: "collapse", fontSize: "1rem" }} aria-label={t({ en: "Truth table", ja: "真理値表", fr: "Table de vérité" })}>
      <thead>
        <tr>
          <th aria-hidden style={{ width: 18 }} />
          {columns.map((c, i) => (
            <th
              key={c}
              style={{
                ...cell,
                color: i >= firstOutput ? "var(--accent)" : "var(--muted)",
                borderBottom: "2px solid var(--line)",
                borderLeft: i === firstOutput ? "2px solid var(--line)" : undefined,
              }}
            >
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => {
          const live = r === active;
          return (
            <tr
              key={r}
              onClick={onPick && (() => onPick(r))}
              aria-current={live || undefined}
              style={{
                cursor: onPick ? "pointer" : undefined,
                background: live ? "color-mix(in srgb, var(--accent) 16%, transparent)" : "transparent",
                transition: "background .25s",
              }}
            >
              <td style={{ width: 18, color: "var(--accent)" }}>
                {live && (
                  <motion.span layoutId={marker} style={{ display: "inline-block" }} transition={{ type: "spring", stiffness: 500, damping: 32 }}>
                    ▶
                  </motion.span>
                )}
              </td>
              {row.map((bit, i) => (
                <td
                  key={i}
                  style={{
                    ...cell,
                    color: bit ? (i >= firstOutput ? "var(--accent)" : "var(--text)") : "var(--muted)",
                    borderLeft: i === firstOutput ? "2px solid var(--line)" : undefined,
                    opacity: live ? 1 : 0.7,
                  }}
                >
                  {bit ? 1 : 0}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
