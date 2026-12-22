import { useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { BitSwitch, Stage } from "../../components/ui";
import { fromBits } from "../adder/logic";

const BITS = 8;
const COL = 60;
const start = [false, false, true, false, true, false, true, false];

const label: CSSProperties = { fontWeight: 700, textAlign: "right", paddingRight: 14, lineHeight: 1.2 };
const value: CSSProperties = { fontFamily: "var(--mono)", fontSize: "1.2rem", paddingLeft: 14 };

export function Register() {
  const [data, setData] = useState(start);
  const [stored, setStored] = useState(start);
  const [ticks, setTicks] = useState(0);
  const changed = data.some((d, i) => d !== stored[i]);

  const tick = () => {
    setStored(data);
    setTicks((t) => t + 1);
  };

  return (
    <Stage title={{ en: "A register: a row of flip-flops", ja: "A register: a row of flip-flops" }} hint={{ en: "Flip some input bits. The register ignores them until you press the clock button.", ja: "Flip some input bits. The register ignores them until you press the clock button." }}>
      <div style={{ overflowX: "auto", contain: "inline-size" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `110px repeat(${BITS}, ${COL}px) auto`,
            gridTemplateRows: "60px 34px 60px",
            alignItems: "center",
            justifyItems: "center",
            width: "max-content",
          }}
        >
          <div style={{ ...label, justifySelf: "end" }}>
            Data in
            <div style={{ fontSize: ".75rem", color: "var(--muted)", fontWeight: 400 }}>wires (D)</div>
          </div>
          {data.map((bit, i) => (
            <BitSwitch key={i} value={bit} onToggle={() => setData(data.map((d, j) => (j === i ? !d : d)))} />
          ))}
          <div style={{ ...value, justifySelf: "start", color: "var(--muted)" }}>= {fromBits(data)}</div>

          <div />
          {data.map((bit, i) => (
            <motion.span
              key={`${ticks}-${i}`}
              initial={ticks ? { opacity: 1, y: -10 } : false}
              animate={{ opacity: 0.35, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.03 }}
              style={{ fontSize: "1.2rem" }}
              aria-hidden
            >
              <span style={{ color: bit ? "var(--accent)" : "var(--muted)" }}>↓</span>
            </motion.span>
          ))}
          <div />

          <div style={{ ...label, justifySelf: "end" }}>
            Register
            <div style={{ fontSize: ".75rem", color: "var(--muted)", fontWeight: 400 }}>8 flip-flops</div>
          </div>
          {stored.map((bit, i) => (
            <motion.div
              key={`${ticks}-${i}`}
              initial={ticks ? { y: -60, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 26, delay: i * 0.04 }}
            >
              <BitSwitch value={bit} />
            </motion.div>
          ))}
          <div style={{ ...value, justifySelf: "start", color: "var(--accent)" }}>= {fromBits(stored)}</div>
        </div>
      </div>
      <div className="controls">
        <motion.button className="btn primary" onClick={tick} whileTap={{ scale: 0.94 }}>
          ⏱ Clock tick: store
        </motion.button>
        <span style={{ color: changed ? "var(--warn)" : "var(--muted)" }}>
          {changed
            ? `The inputs changed, but the register still holds ${fromBits(stored)} until the next tick.`
            : "The register matches its inputs."}
        </span>
      </div>
    </Stage>
  );
}
