import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { pick, T, useT } from "../../../i18n";
import { GATES, GATE_KINDS, rowIndex, truthTable, type GateKind } from "./logic";
import { GateSymbol, Led, Wire, gatePorts, type Box } from "./svg";
import { TruthTable } from "./TruthTable";
import { WIRE_START, WiredInputs } from "./WiredInputs";

const HEIGHT = 200;
const INPUT_Y = { 1: [100], 2: [60, 140] } as const;
const BOX: Box = { x: 150, y: 58, w: 96, h: 84 };
const BEND_X = 100;
const LED_X = 340;

export function GatePlayground() {
  const t = useT();
  const [kind, setKind] = useState<GateKind>("AND");
  const [bits, setBits] = useState<[boolean, boolean]>([true, false]);
  const gate = GATES[kind];
  const inputs = bits.slice(0, gate.arity);
  const out = gate.fn(bits[0], bits[1]);
  const ports = gatePorts(kind, BOX);
  const ys = INPUT_Y[gate.arity];
  const table = truthTable(kind);

  const toggle = (i: number) => setBits((b) => (i === 0 ? [!b[0], b[1]] : [b[0], !b[1]]));
  const pickRow = (r: number) => {
    const row = table[r]!.inputs;
    setBits((b) => [row[0]!, row[1] ?? b[1]]);
  };

  return (
    <Stage
      title={{ en: "Gate playground", ja: "ゲートで遊んでみよう", fr: "Bac à sable des portes" }}
      hint={{
        en: "Pick a gate, flip the inputs, or click a row of the truth table.",
        ja: "ゲートを選んで入力を切り替えてみましょう。真理値表の行をクリックしてもかまいません。",
        fr: "Choisissez une porte, basculez les entrées, ou cliquez sur une ligne de la table de vérité.",
      }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 14 }} role="tablist">
        {GATE_KINDS.map((k) => (
          <button key={k} role="tab" aria-selected={k === kind} className={k === kind ? "btn primary" : "btn"} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}>
        <WiredInputs
          width={380}
          height={HEIGHT}
          label={t({ en: `${kind} gate, output ${Number(out)}`, ja: `${kind}ゲート、出力は${Number(out)}`, fr: `Porte ${kind}, sortie ${Number(out)}` })}
          inputs={ys.map((y, i) => ({ name: i === 0 ? "A" : "B", y, value: bits[i]!, onToggle: () => toggle(i) }))}
        >
          {ports.inputs.map((p, i) => (
            <Wire key={i} d={`M${WIRE_START} ${ys[i]} H${BEND_X} V${p.y} H${p.x}`} on={bits[i]!} />
          ))}
          <Wire d={`M${ports.output.x} ${ports.output.y} H${LED_X - 18}`} on={out} delay={0.25} />
          <AnimatePresence initial={false}>
            <motion.g
              key={kind}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
            >
              <GateSymbol kind={kind} box={BOX} on={out} />
            </motion.g>
          </AnimatePresence>
          <Led at={{ x: LED_X, y: 100 }} on={out} label={t({ en: "OUT", ja: "出力", fr: "SORTIE" })} />
        </WiredInputs>
        <TruthTable
          columns={gate.arity === 1 ? ["A", t({ en: "OUT", ja: "出力", fr: "SORTIE" })] : ["A", "B", t({ en: "OUT", ja: "出力", fr: "SORTIE" })]}
          rows={table.map((r) => [...r.inputs, r.out])}
          outputs={1}
          active={rowIndex(inputs)}
          onPick={pickRow}
        />
      </div>
      <p style={{ margin: "14px 0 0" }}>
        <T
          en={<><strong style={{ color: "var(--accent)" }}>{kind}</strong> {gate.rule.en}</>}
          ja={<><strong style={{ color: "var(--accent)" }}>{kind}</strong>{gate.rule.ja}</>}
          fr={<><strong style={{ color: "var(--accent)" }}>{kind}</strong> {pick(gate.rule, "fr")}</>}
        />
      </p>
    </Stage>
  );
}
