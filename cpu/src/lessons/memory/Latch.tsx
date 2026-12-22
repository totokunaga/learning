import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Stage, useTicker } from "../../components/ui";
import { Dot, GateSymbol, Led, Wire, gatePorts, type Box, type Point } from "../gates/svg";
import { LATCH_START, isSettled, latchTick, type LatchInputs } from "./logic";

const OR_BOX: Box = { x: 170, y: 80, w: 90, h: 80 };
const NOT_BOX: Box = { x: 170, y: 190, w: 70, h: 50 };
const AND_BOX: Box = { x: 330, y: 110, w: 90, h: 80 };
const or = gatePorts("OR", OR_BOX);
const not = gatePorts("NOT", NOT_BOX);
const and = gatePorts("AND", AND_BOX);
const [orLoop, orSet] = or.inputs as [Point, Point];
const [andOr, andNot] = and.inputs as [Point, Point];
const notIn = not.inputs[0]!;
const BEND = 295;
const LOOP_X = 480;
const LOOP_TOP = 40;
const LOOP_LEFT = 130;
const Q_LED: Point = { x: 560, y: and.output.y };

const WIRES = {
  set: `M20 ${orSet.y} H${orSet.x}`,
  reset: `M20 ${notIn.y} H${notIn.x}`,
  orOut: `M${or.output.x} ${or.output.y} H${BEND} V${andOr.y} H${andOr.x}`,
  notOut: `M${not.output.x} ${not.output.y} H${BEND} V${andNot.y} H${andNot.x}`,
  q: `M${and.output.x} ${and.output.y} H${Q_LED.x - 18}`,
  loop: `M${LOOP_X} ${and.output.y} V${LOOP_TOP} H${LOOP_LEFT} V${orLoop.y} H${orLoop.x}`,
};

const TICK_MS = 300;
const PULSE_MS = 1500;

type Button = "set" | "reset";

function LoopFlow({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  if (!on || reduce) return null;
  return (
    <motion.path
      d={WIRES.loop}
      fill="none"
      strokeWidth={4}
      strokeLinecap="round"
      strokeDasharray="1 16"
      style={{ stroke: "var(--text)" }}
      initial={{ strokeDashoffset: 0, opacity: 0 }}
      animate={{ strokeDashoffset: -17, opacity: 1 }}
      transition={{ strokeDashoffset: { duration: 0.5, ease: "linear", repeat: Infinity }, opacity: { delay: 0.3 } }}
    />
  );
}

function InputLabel({ y, label, on }: { y: number; label: string; on: boolean }) {
  return (
    <text x={20} y={y - 14} fontSize={13} fontWeight={800} style={{ fill: on ? "var(--accent)" : "var(--muted)", transition: "fill .3s" }}>
      {label}
    </text>
  );
}

export function Latch() {
  const [held, setHeld] = useState<Button | null>(null);
  const [wires, setWires] = useState(LATCH_START);
  const inputs: LatchInputs = { set: held === "set", reset: held === "reset" };

  useTicker(!isSettled(wires, inputs), TICK_MS, () => setWires((w) => latchTick(w, inputs)));

  useEffect(() => {
    if (!held) return;
    const id = window.setTimeout(() => setHeld(null), PULSE_MS);
    return () => window.clearTimeout(id);
  }, [held]);

  let status = "Q = 0. Press Set to store a 1.";
  if (held === "set") status = "S = 1. The OR lights up, then the AND, then Q, and Q flows back into the OR.";
  else if (held === "reset") status = "R = 1. The NOT outputs 0, the AND switches off, and the loop breaks.";
  else if (wires.q) status = "Q = 1, and it stays 1 even though S is back to 0. The loop is storing it.";

  return (
    <Stage title={{ en: "A latch: a loop that remembers one bit", ja: "A latch: a loop that remembers one bit" }} hint={{ en: "Press Set, then wait until the button turns off. Q stays on. Press Reset to clear it.", ja: "Press Set, then wait until the button turns off. Q stays on. Press Reset to clear it." }}>
      <svg viewBox="0 0 620 260" width={620} role="img" aria-label={`Latch storing Q = ${Number(wires.q)}`}>
        <Wire d={WIRES.set} on={inputs.set} />
        <Wire d={WIRES.reset} on={inputs.reset} />
        <Wire d={WIRES.orOut} on={wires.orOut} />
        <Wire d={WIRES.notOut} on={wires.notReset} />
        <Wire d={WIRES.q} on={wires.q} />
        <Wire d={WIRES.loop} on={wires.q} />
        <LoopFlow on={wires.q} />
        <Dot at={{ x: LOOP_X, y: and.output.y }} on={wires.q} />
        <InputLabel y={orSet.y} label="S (set)" on={inputs.set} />
        <InputLabel y={notIn.y} label="R (reset)" on={inputs.reset} />
        <text
          x={(LOOP_X + LOOP_LEFT) / 2}
          y={LOOP_TOP - 12}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          style={{ fill: wires.q ? "var(--accent)" : "var(--muted)", transition: "fill .3s" }}
        >
          ↺ feedback loop: Q feeds back into the OR
        </text>
        <GateSymbol kind="OR" box={OR_BOX} on={wires.orOut} />
        <GateSymbol kind="NOT" box={NOT_BOX} on={wires.notReset} />
        <GateSymbol kind="AND" box={AND_BOX} on={wires.q} />
        <Led at={Q_LED} on={wires.q} label="Q (stored)" r={20} />
      </svg>
      <div className="controls">
        <button className={held === "set" ? "btn primary" : "btn"} onClick={() => setHeld("set")} aria-pressed={held === "set"}>
          Set (S)
        </button>
        <button className={held === "reset" ? "btn primary" : "btn"} onClick={() => setHeld("reset")} aria-pressed={held === "reset"}>
          Reset (R)
        </button>
      </div>
      <p aria-live="polite" style={{ margin: "12px 0 0", minHeight: "1.6em" }}>
        {status}
      </p>
    </Stage>
  );
}
