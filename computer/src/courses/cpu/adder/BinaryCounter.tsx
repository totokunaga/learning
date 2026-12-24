import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { useT } from "../../../i18n";
import { MAX, PLACES, toBits } from "./logic";

const COL = 70;

export function BinaryCounter() {
  const t = useT();
  const [n, setN] = useState(5);
  const [counting, setCounting] = useState(false);
  const bits = toBits(n);

  useTicker(counting, 900, () => setN((v) => (v + 1) % (MAX + 1)));

  const terms = PLACES.map((p, i) => (bits[i] ? p : 0));

  return (
    <Stage
      title={{ en: "Counting in binary", ja: "2進数で数えてみよう", fr: "Compter en binaire" }}
      hint={{
        en: "Click a bit to flip it, or press Count and watch the bits roll over like an odometer.",
        ja: "ビットをクリックすると0と1が切り替わります。「数える」を押すと、車の走行距離計のようにビットが繰り上がっていくようすが見られます。",
        fr: "Cliquez sur un bit pour l’inverser, ou appuyez sur Compter et regardez les bits revenir à zéro comme un compteur kilométrique.",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${PLACES.length}, ${COL}px)`, rowGap: 8, justifyItems: "center" }}>
          {PLACES.map((p) => (
            <div key={`place-${p}`} style={{ color: "var(--accent-2)", fontWeight: 700, fontFamily: "var(--mono)" }}>
              {t({ en: `${p}s`, ja: `${p}の位`, fr: `les ${p}` })}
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
          {counting ? t({ en: "⏸ Pause", ja: "⏸ 一時停止", fr: "⏸ Pause" }) : t({ en: "▶ Count", ja: "▶ 数える", fr: "▶ Compter" })}
        </button>
        <button className="btn" onClick={() => setN(0)}>
          {t({ en: "Reset to 0", ja: "0に戻す", fr: "Remettre à 0" })}
        </button>
        <span style={{ color: "var(--muted)" }}>
          {n === MAX
            ? t({
                en: "1111 = 15, the biggest number 4 bits can hold. One more and every bit rolls back to 0.",
                ja: "1111 = 15 は、4ビットで表せるいちばん大きな数です。あと1つ増やすと、すべてのビットが0に戻ります。",
                fr: "1111 = 15 : le plus grand nombre que 4 bits peuvent contenir. Un de plus, et tous les bits repassent à 0.",
              })
            : t({ en: "Each column is worth double the one to its right.", ja: "どの桁も、位の値は右隣の桁の2倍です。", fr: "Chaque colonne vaut le double de celle de droite." })}
        </span>
      </div>
    </Stage>
  );
}
