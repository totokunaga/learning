import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { toneColor, type Tone } from "../../../components/viz";
import { bytes } from "./gpus";

export type Segment = { id: string; name: Bi; bytes: number; tone: Tone };

const spring = { type: "spring", stiffness: 200, damping: 30 } as const;

/**
 * One GPU's memory as a bar that fills from the left. The line marks what the GPU holds. Whatever lies past it is
 * hatched, because that part does not fit.
 */
export function MemoryBar({ segments, capacity, capacityName }: { segments: readonly Segment[]; capacity: number; capacityName: Bi }) {
  const t = useT();
  const total = segments.reduce((s, x) => s + x.bytes, 0);
  const full = Math.max(total, capacity);
  const share = (b: number) => `${(b / full) * 100}%`;
  const over = total > capacity;
  return (
    <div className="ix-membar">
      <div className="ix-membar-track" role="img" aria-label={t({ en: `${bytes(total)} used of ${bytes(capacity)}`, ja: `${bytes(capacity)}のうち${bytes(total)}を使用` })}>
        {segments.map((s) => (
          <motion.span key={s.id} className="ix-membar-seg" initial={false} animate={{ width: share(s.bytes) }} transition={spring} style={{ background: toneColor(s.tone) }} />
        ))}
        {over && <motion.span className="ix-membar-over" initial={false} animate={{ left: share(capacity), width: share(total - capacity) }} transition={spring} />}
        <motion.span className="ix-membar-cap" initial={false} animate={{ left: share(capacity) }} transition={spring} />
      </div>
      <div className="ix-membar-scale">
        <motion.span
          initial={false}
          animate={{ left: share(capacity), x: capacity / full < 0.5 ? "0%" : "-100%" }}
          transition={spring}
        >
          {t(capacityName)}: {bytes(capacity)}
        </motion.span>
      </div>
      <ul className="ix-membar-key">
        {segments.map((s) => (
          <li key={s.id}>
            <i style={{ background: toneColor(s.tone) }} />
            {t(s.name)} <b>{bytes(s.bytes)}</b>
          </li>
        ))}
        <li className={over ? "ix-membar-total over" : "ix-membar-total"}>
          <T en="Total" ja="合計" /> <b>{bytes(total)}</b>
        </li>
      </ul>
    </div>
  );
}
