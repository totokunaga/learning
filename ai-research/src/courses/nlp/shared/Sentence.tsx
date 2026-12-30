import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { toneColor, type Tone } from "../../../components/viz";
import "./nlp.css";

export type Arc = {
  /** Word positions. The arrowhead is at `to`. */
  from: number;
  to: number;
  tone: Tone;
  dashed?: boolean;
  /** From 0 to 1. A stronger link gets a thicker line. */
  weight?: number;
};
type Spot = { x: number; top: number; bottom: number };

const curve = (a: Spot, b: Spot) => {
  if (Math.abs(a.top - b.top) < 8) {
    const lift = Math.min(42, 14 + Math.abs(a.x - b.x) * 0.16);
    return `M${a.x} ${a.top - 3}C${a.x} ${a.top - lift} ${b.x} ${b.top - lift} ${b.x} ${b.top - 5}`;
  }
  const down = b.top > a.top;
  const [y1, y2] = down ? [a.bottom + 3, b.top - 5] : [a.top - 3, b.bottom + 5];
  const mid = (y1 + y2) / 2;
  return `M${a.x} ${y1}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${y2}`;
};
/** A small triangle whose tip touches the word. */
const head = (a: Spot, b: Spot) => {
  const up = a.top - b.top > 8;
  const y = up ? b.bottom + 1 : b.top - 1;
  const back = up ? 8 : -8;
  return `M${b.x} ${y}L${b.x - 5} ${y + back}L${b.x + 5} ${y + back}Z`;
};

/** A sentence as chips that wrap like text, with arrows between words. */
export function Sentence({
  words,
  arcs = [],
  look,
  onWord,
  label,
  tight = false,
}: {
  words: readonly ReactNode[];
  arcs?: readonly Arc[];
  /** Extra classes for a word: `ask`, `key`, `hit`, `pick`, or `off`. */
  look?: (i: number) => string;
  /** Makes the words buttons. */
  onWord?: (i: number) => void;
  /** Read aloud for a word button. */
  label?: (i: number) => string;
  /** Leaves out the room for arrows. */
  tight?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<readonly Spot[]>([]);
  useLayoutEffect(() => {
    const el = host.current!;
    const read = () => {
      const box = el.getBoundingClientRect();
      setSpots(
        [...el.querySelectorAll<HTMLElement>(".nl-word")].map((w) => {
          const r = w.getBoundingClientRect();
          return { x: r.left - box.left + r.width / 2, top: r.top - box.top, bottom: r.bottom - box.top };
        }),
      );
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, [words]);

  return (
    <div ref={host} className={tight ? "nl-sentence tight" : "nl-sentence"}>
      {words.map((w, i) =>
        onWord ? (
          <button key={i} type="button" className={`nl-word ${look?.(i) ?? ""}`} aria-label={label?.(i)} onClick={() => onWord(i)}>
            {w}
          </button>
        ) : (
          <span key={i} className={`nl-word ${look?.(i) ?? ""}`}>
            {w}
          </span>
        ),
      )}
      <svg aria-hidden>
        {arcs.map((a, k) => {
          const [p, q] = [spots[a.from], spots[a.to]];
          if (!p || !q || a.from === a.to) return null;
          const weight = a.weight ?? 0.6;
          return (
            <g key={`${k}-${a.from}-${a.to}-${a.tone}-${p.x}-${q.x}`} style={{ stroke: toneColor(a.tone), fill: toneColor(a.tone), opacity: 0.25 + 0.75 * Math.min(1, weight * 1.6) }}>
              {a.dashed ? (
                <motion.path d={curve(p, q)} fill="none" strokeWidth={2} strokeDasharray="5 5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
              ) : (
                <motion.path d={curve(p, q)} fill="none" strokeWidth={1.5 + weight * 3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45 }} />
              )}
              <motion.path d={head(p, q)} stroke="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
