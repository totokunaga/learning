import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BitSwitch, Stage, useTicker } from "../../components/ui";
import { MAX, PLACES, toBits } from "./logic";

const COL = 70;

export function BinaryCounter() {
  const [n, setN] = useState(5);
  const [counting, setCounting] = useState(false);
  const bits = toBits(n);

  useTicker(counting, 900, () => setN((v) => (v + 1) % (MAX + 1)));

  const terms = PLACES.map((p, i) => (bits[i] ? p : 0));

  return (
    <Stage title={{ en: "Counting in binary", ja: "Counting in binary" }} hint={{ en: "Click a bit to flip it, or press Count and watch the bits roll over like an odometer.", ja: "Click a bit to flip it, or press Count and watch the bits roll over like an odometer." }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${PLACES.length}, ${COL}px)`, rowGap: 8, justifyItems: "center" }}>
          {PLACES.map((p) => (
            <div key={`place-${p}`} style={{ color: "var(--accent-2)", fontWeight: 700, fontFamily: "var(--mono)" }}>
              {p}s
            </div>
          ))}
          {bits.map((bit, i) => (
            <div key={`bit-${i}`} style={{ perspective: 400, height: 54 }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={String(bit)}
                  initial={{ rotateX: -90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: 90, opacity: 0 }}
                  transition={{ duration: 0.14, delay: counting ? (PLACES.length - 1 - i) * 0.07 : 0 }}
                >
                  <BitSwitch value={bit} onToggle={() => setN((v) => v ^ PLACES[i]!)} />
                </motion.div>
              </AnimatePresence>
            </div>
          ))}
          {terms.map((t, i) => (
            <div
              key={`term-${i}`}
              style={{ fontFamily: "var(--mono)", color: t ? "var(--accent)" : "var(--muted)", opacity: t ? 1 : 0.6, transition: "color .2s" }}
            >
              {i > 0 && <span style={{ color: "var(--muted)" }}>+ </span>}
              {t}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: "2.4rem", color: "var(--muted)" }}>=</span>
          <div
            aria-live="polite"
            style={{
              position: "relative",
              overflow: "hidden",
              width: 110,
              height: 84,
              borderRadius: 14,
              border: "2px solid var(--line)",
              background: "var(--panel-2)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={n}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "var(--mono)", color: "var(--accent)", lineHeight: 1 }}
              >
                {n}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="controls">
        <button className="btn primary" onClick={() => setCounting((c) => !c)}>
          {counting ? "⏸ Pause" : "▶ Count"}
        </button>
        <button className="btn" onClick={() => setN(0)}>
          Reset to 0
        </button>
        <span style={{ color: "var(--muted)" }}>
          {n === MAX
            ? "1111 = 15, the biggest number 4 bits can hold. One more and every bit rolls back to 0."
            : "Each column is worth double the one to its right."}
        </span>
      </div>
    </Stage>
  );
}
