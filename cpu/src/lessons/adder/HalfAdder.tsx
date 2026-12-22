import { useState } from "react";
import { Stage } from "../../components/ui";
import { gatePorts, Dot, GateSymbol, Led, Wire, type Box, type Point } from "../gates/svg";
import { TruthTable } from "../gates/TruthTable";
import { WIRE_START, WiredInputs } from "../gates/WiredInputs";
import { halfAdd } from "./logic";

const HEIGHT = 240;
const A_Y = 60;
const B_Y = 180;
const XOR_BOX: Box = { x: 200, y: 20, w: 96, h: 80 };
const AND_BOX: Box = { x: 200, y: 140, w: 96, h: 80 };
const A_BEND = 110;
const B_BEND = 150;
const LED_X = 400;

const xor = gatePorts("XOR", XOR_BOX);
const and = gatePorts("AND", AND_BOX);
const xorIn = xor.inputs as [Point, Point];
const andIn = and.inputs as [Point, Point];

const WIRES = {
  aToXor: `M${WIRE_START} ${A_Y} H${A_BEND} V${xorIn[0].y} H${xorIn[0].x}`,
  aToAnd: `M${A_BEND} ${A_Y} V${andIn[0].y} H${B_BEND - 8} a8 8 0 0 1 16 0 H${andIn[0].x}`,
  bToAnd: `M${WIRE_START} ${B_Y} H${B_BEND} V${andIn[1].y} H${andIn[1].x}`,
  bToXor: `M${B_BEND} ${B_Y} V${xorIn[1].y} H${xorIn[1].x}`,
  sum: `M${xor.output.x} ${xor.output.y} H${LED_X - 18}`,
  carry: `M${and.output.x} ${and.output.y} H${LED_X - 18}`,
};

const ROWS = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
] as const;

export function HalfAdder() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(true);
  const { sum, carry } = halfAdd(a, b);
  const total = Number(a) + Number(b);

  return (
    <Stage title={{ en: "Half adder: one XOR + one AND", ja: "Half adder: one XOR + one AND" }} hint={{ en: "Flip A and B. Each input goes to both gates.", ja: "Flip A and B. Each input goes to both gates." }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}>
        <WiredInputs
          width={440}
          height={HEIGHT}
          label={`Half adder: sum ${Number(sum)}, carry ${Number(carry)}`}
          inputs={[
            { name: "A", y: A_Y, value: a, onToggle: () => setA(!a) },
            { name: "B", y: B_Y, value: b, onToggle: () => setB(!b) },
          ]}
        >
          <Wire d={WIRES.aToXor} on={a} />
          <Wire d={WIRES.aToAnd} on={a} />
          <Wire d={WIRES.bToAnd} on={b} />
          <Wire d={WIRES.bToXor} on={b} />
          <Wire d={WIRES.sum} on={sum} delay={0.25} />
          <Wire d={WIRES.carry} on={carry} delay={0.25} />
          <Dot at={{ x: A_BEND, y: A_Y }} on={a} />
          <Dot at={{ x: B_BEND, y: B_Y }} on={b} />
          <GateSymbol kind="XOR" box={XOR_BOX} on={sum} />
          <GateSymbol kind="AND" box={AND_BOX} on={carry} />
          <Led at={{ x: LED_X, y: xor.output.y }} on={sum} label="SUM" />
          <Led at={{ x: LED_X, y: and.output.y }} on={carry} label="CARRY" />
        </WiredInputs>
        <TruthTable
          columns={["A", "B", "Carry", "Sum"]}
          rows={ROWS.map(([x, y]) => {
            const r = halfAdd(x, y);
            return [x, y, r.carry, r.sum];
          })}
          outputs={2}
          active={Number(a) * 2 + Number(b)}
          onPick={(r) => {
            const [x, y] = ROWS[r]!;
            setA(x);
            setB(y);
          }}
        />
      </div>
      <p style={{ margin: "14px 0 0", fontFamily: "var(--mono)", fontSize: "1.05rem" }}>
        {Number(a)} + {Number(b)} = <span style={{ color: "var(--accent)" }}>{Number(carry)}{Number(sum)}</span> in binary
        <span style={{ color: "var(--muted)" }}> (carry {Number(carry)}, sum {Number(sum)}) = {total}</span>
      </p>
    </Stage>
  );
}
