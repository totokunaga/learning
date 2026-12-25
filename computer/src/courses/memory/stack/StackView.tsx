import { motion } from "motion/react";
import { useT, type Bi } from "../../../i18n";
import type { Event, Frame, Machine, Word } from "./machine";

export const VIEW_W = 340;
const TOP = 30;
const TAG_X = 4;
const TAG_W = 86;
const ROW_X = 96;
const ROW_W = 180;
const GUARD_H = 40;

const FN_COLOR: Record<string, string> = {
  main: "var(--accent-2)",
  sum: "var(--electron)",
  square: "var(--accent)",
  fact: "var(--warn)",
};
const colorOf = (fn: string) => FN_COLOR[fn] ?? "var(--accent)";

export const frameLabel = (f: { fn: string; args: readonly number[] }) => `${f.fn}(${f.args.join(", ")})`;

function returnText(w: Extract<Word, { kind: "ret" }>): Bi {
  if (!w.to) return { en: "↩ start code", ja: "↩ 起動コード", fr: "↩ code de démarrage" };
  return { en: `↩ ${w.to.fn}, line ${w.to.line + 1}`, ja: `↩ ${w.to.fn} の${w.to.line + 1}行目`, fr: `↩ ${w.to.fn}, ligne ${w.to.line + 1}` };
}

export function stackHeight(capacity: number, rowH: number, guard: boolean) {
  return TOP + capacity * rowH + (guard ? GUARD_H : 0) + 34;
}

export function StackView({
  m,
  event,
  stepKey,
  rowH,
  guard = false,
  label,
}: {
  m: Machine;
  event: Event | null;
  /** Changes on every step, so the return-value chip flies again. */
  stepKey: number;
  rowH: number;
  guard?: boolean;
  label: Bi;
}) {
  const t = useT();
  const capacity = m.words.length;
  const rowY = (i: number) => TOP + i * rowH;
  const owner = new Map(m.frames.map((f) => [f.id, f]));
  const height = stackHeight(capacity, rowH, guard);
  const bottom = rowY(capacity);
  const font = rowH >= 24 ? 13 : 11;

  const flight = (() => {
    if (event?.kind !== "return") return null;
    const fromY = rowY(event.from.base) + rowH / 2;
    const to = event.to;
    if (!to) return { fromY, toY: TOP - 18, value: event.value };
    const intoRow = m.words.findIndex((w, i) => i >= to.base && i < to.base + to.size && w?.kind === "var" && w.name === event.into);
    const row = intoRow >= 0 ? intoRow : to.base + to.size - 1;
    return { fromY, toY: rowY(row) + rowH / 2, value: event.value };
  })();

  const crash = event?.kind === "overflow" ? event : null;

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${height}`} width={VIEW_W} className="stack-view" role="img" aria-label={t(label)}>
      <text x={ROW_X + ROW_W / 2} y={16} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "▲ higher addresses", ja: "▲ 大きいアドレス", fr: "▲ adresses plus hautes" })}
      </text>

      {m.words.map((_, i) => (
        <rect key={`slot-${i}`} x={ROW_X} y={rowY(i) + 1} width={ROW_W} height={rowH - 2} rx={4} strokeDasharray="2 4" style={{ fill: "none", stroke: "var(--line)" }} />
      ))}

      {m.frames.map((f: Frame) => {
        const color = colorOf(f.fn);
        const y = rowY(f.base);
        const h = f.size * rowH;
        return (
          <motion.g key={`tag-${f.id}`} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
            <rect x={TAG_X} y={y + 1} width={TAG_W} height={h - 2} rx={6} style={{ fill: `color-mix(in srgb, ${color} 22%, var(--panel))`, stroke: color }} />
            <text x={TAG_X + TAG_W / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize={font} fontWeight={800} style={{ fill: color, fontFamily: "var(--mono)" }}>
              {frameLabel(f)}
            </text>
          </motion.g>
        );
      })}

      {m.words.map((w, i) => {
        if (!w) return null;
        const live = i < m.sp && owner.has(w.frame);
        const fn = live ? owner.get(w.frame)!.fn : "";
        const color = live ? colorOf(fn) : "var(--muted)";
        return (
          <motion.g key={`w-${w.frame}-${i}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: live ? 1 : 0.45, x: 0 }} transition={{ duration: 0.3 }}>
            <rect
              x={ROW_X}
              y={rowY(i) + 1}
              width={ROW_W}
              height={rowH - 2}
              rx={4}
              strokeDasharray={live ? undefined : "4 3"}
              style={{ fill: live ? `color-mix(in srgb, ${color} 12%, var(--bg))` : "var(--bg)", stroke: color }}
            />
            <text
              x={ROW_X + 10}
              y={rowY(i) + rowH / 2 + font / 2 - 1}
              fontSize={font}
              style={{ fill: w.kind === "ret" ? "var(--muted)" : "var(--text)", fontFamily: "var(--mono)" }}
            >
              {w.kind === "var" ? `${w.name} = ${w.value ?? "?"}` : t(returnText(w))}
            </text>
          </motion.g>
        );
      })}

      {guard && (
        <g>
          <rect x={ROW_X} y={bottom + 4} width={ROW_W} height={GUARD_H - 8} rx={4} style={{ fill: "url(#stack-guard)", stroke: "var(--bad)" }} />
          <defs>
            <pattern id="stack-guard" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={8} height={8} style={{ fill: "color-mix(in srgb, var(--bad) 12%, var(--panel))" }} />
              <line x1={0} y1={0} x2={0} y2={8} strokeWidth={3} style={{ stroke: "color-mix(in srgb, var(--bad) 40%, transparent)" }} />
            </pattern>
          </defs>
          {!crash && (
            <text x={ROW_X + ROW_W / 2} y={bottom + GUARD_H / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} style={{ fill: "var(--bad)" }}>
              {t({ en: "guard: off limits", ja: "ガード：立ち入り禁止", fr: "page de garde : interdite" })}
            </text>
          )}
        </g>
      )}

      {crash && (
        <motion.g
          key={`crash-${stepKey}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
          transition={{ duration: 0.5 }}
        >
          <rect
            x={ROW_X}
            y={rowY(m.sp) + 1}
            width={ROW_W}
            height={crash.needed * rowH - 2}
            rx={4}
            strokeWidth={2.5}
            style={{ fill: "color-mix(in srgb, var(--bad) 30%, transparent)", stroke: "var(--bad)" }}
          />
          <text x={ROW_X + ROW_W / 2} y={rowY(m.sp) + (crash.needed * rowH) / 2 + 4} textAnchor="middle" fontSize={font} fontWeight={800} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
            {frameLabel(crash)} 💥
          </text>
        </motion.g>
      )}

      <motion.g initial={false} animate={{ y: rowY(m.sp) }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
        <g style={{ color: crash ? "var(--bad)" : "var(--text)" }}>
          <path d={`M${ROW_X + ROW_W + 4},0 l10,-6 v12 z`} style={{ fill: "currentColor" }} />
          <line x1={ROW_X + ROW_W + 14} x2={ROW_X + ROW_W + 26} y1={0} y2={0} strokeWidth={2} style={{ stroke: "currentColor" }} />
          <text x={ROW_X + ROW_W + 30} y={5} fontSize={13} fontWeight={800} style={{ fill: "currentColor", fontFamily: "var(--mono)" }}>
            SP
          </text>
        </g>
      </motion.g>

      {flight && (
        <motion.g
          key={`ret-${stepKey}`}
          initial={{ y: flight.fromY, opacity: 1 }}
          animate={{ y: flight.toY, opacity: [1, 1, 0] }}
          transition={{ duration: 0.8, ease: "easeInOut", opacity: { duration: 1.3, times: [0, 0.7, 1] } }}
        >
          <g style={{ color: "var(--good)" }}>
            <rect x={ROW_X + ROW_W - 58} y={-11} width={52} height={22} rx={11} style={{ fill: "currentColor", filter: "drop-shadow(0 0 6px currentColor)" }} />
            <text x={ROW_X + ROW_W - 32} y={4} textAnchor="middle" fontSize={12} fontWeight={800} style={{ fill: "var(--bg)", fontFamily: "var(--mono)" }}>
              {flight.value}
            </text>
          </g>
        </motion.g>
      )}

      <text x={ROW_X + ROW_W / 2} y={height - 8} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "▼ the stack grows toward lower addresses", ja: "▼ スタックは小さいアドレスへ伸びる", fr: "▼ la pile grandit vers les adresses basses" })}
      </text>
    </svg>
  );
}
