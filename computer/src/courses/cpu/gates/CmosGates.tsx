import { useState } from "react";
import { motion } from "motion/react";
import { BitSwitch, Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { CMOS, CMOS_KINDS, evaluate, type CmosKind, type CmosState, type Inputs } from "./cmos";
import { Led, Wire } from "./svg";

type FetSpot = { x: number; y1: number; y2: number };
type Segment = { d: string; net: "up" | "down"; fet?: number };
type Layout = { up: readonly FetSpot[]; down: readonly FetSpot[]; segments: readonly Segment[] };

const RAIL_TOP = 40;
const RAIL_BOTTOM = 340;
const OUT: { x: number; y: number } = { x: 300, y: 180 };

const LAYOUTS: Record<CmosKind, Layout> = {
  NOT: {
    up: [{ x: 300, y1: 80, y2: 140 }],
    down: [{ x: 300, y1: 220, y2: 280 }],
    segments: [
      { d: "M300 40 V80", net: "up" },
      { d: "M300 140 V180", net: "up" },
      { d: "M300 180 V220", net: "down" },
      { d: "M300 280 V340", net: "down" },
    ],
  },
  NAND: {
    up: [
      { x: 230, y1: 80, y2: 140 },
      { x: 370, y1: 80, y2: 140 },
    ],
    down: [
      { x: 300, y1: 205, y2: 250 },
      { x: 300, y1: 270, y2: 315 },
    ],
    segments: [
      { d: "M230 40 V80", net: "up", fet: 0 },
      { d: "M230 140 V160 H300", net: "up", fet: 0 },
      { d: "M370 40 V80", net: "up", fet: 1 },
      { d: "M370 140 V160 H300", net: "up", fet: 1 },
      { d: "M300 160 V180", net: "up" },
      { d: "M300 180 V205", net: "down" },
      { d: "M300 250 V270", net: "down" },
      { d: "M300 315 V340", net: "down" },
    ],
  },
};

const live = (s: Segment, state: CmosState) => {
  const net = s.net === "up" ? state.up : state.down;
  return net.connected && (s.fet === undefined || net.fets[s.fet] === true);
};

const CAPTION: Record<"high" | "low", Bi> = {
  high: {
    en: "The pMOS side connects the output to the power line. The nMOS side has a gap, so ground is cut off. The output wire sits at 1 V, which means 1.",
    ja: "pMOS側が出力を電源線につないでいます。nMOS側にはすき間があるので、出力はグラウンドから切り離されています。出力の配線は1 Vになり、これは1を意味します。",
    fr: "Le côté pMOS relie la sortie à la ligne d’alimentation. Le côté nMOS est coupé, donc la masse est isolée. Le fil de sortie est à 1 V, ce qui veut dire 1.",
  },
  low: {
    en: "The nMOS side connects the output to ground. The pMOS side has a gap, so the power line is cut off. The output wire sits at 0 V, which means 0.",
    ja: "nMOS側が出力をグラウンドにつないでいます。pMOS側にはすき間があるので、出力は電源線から切り離されています。出力の配線は0 Vになり、これは0を意味します。",
    fr: "Le côté nMOS relie la sortie à la masse. Le côté pMOS est coupé, donc la ligne d’alimentation est isolée. Le fil de sortie est à 0 V, ce qui veut dire 0.",
  },
};

const ON_AT: Record<"pmos" | "nmos", Bi> = {
  pmos: { en: "on at 0", ja: "0でON", fr: "passant à 0" },
  nmos: { en: "on at 1", ja: "1でON", fr: "passant à 1" },
};

function FetSwitch({ spot, label, onAt, conducts }: { spot: FetSpot; label: string; onAt: Bi; conducts: boolean }) {
  const t = useT();
  const { x, y1, y2 } = spot;
  const color = conducts ? "var(--accent)" : "var(--muted)";
  return (
    <g>
      <g style={{ stroke: color, fill: color, transition: "stroke .3s, fill .3s" }}>
        <motion.line
          x1={x}
          y1={y1}
          initial={false}
          animate={{ x2: conducts ? x : x + 20, y2: conducts ? y2 : y2 - 10 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={x} cy={y1} r={4} />
        <circle cx={x} cy={y2} r={4} />
      </g>
      <text x={x + 28} y={(y1 + y2) / 2 - 2} fontSize={13} fontWeight={700} style={{ fill: "var(--text)" }}>
        {label}
      </text>
      <text x={x + 28} y={(y1 + y2) / 2 + 14} fontSize={11} style={{ fill: "var(--muted)" }}>
        {t(onAt)}
      </text>
    </g>
  );
}

export function CmosGates() {
  const t = useT();
  const [kind, setKind] = useState<CmosKind>("NOT");
  const [inputs, setInputs] = useState<Inputs>({ a: true, b: true });
  const gate = CMOS[kind];
  const layout = LAYOUTS[kind];
  const state = evaluate(kind, inputs);
  const bit = (v: boolean) => (v ? 1 : 0);
  const expr = kind === "NOT" ? `NOT ${bit(inputs.a)}` : `${bit(inputs.a)} NAND ${bit(inputs.b)}`;

  return (
    <Stage
      title={{ en: "Real gates, built from two kinds of transistor", ja: "2種類のトランジスタでできた本物のゲート", fr: "De vraies portes, faites de deux types de transistors" }}
      hint={{
        en: "Flip the input or inputs. Each time, exactly one side connects the output, either to the power line or to ground.",
        ja: "入力を切り替えてみましょう。出力はいつも、電源線かグラウンドのどちらか一方だけにつながります。",
        fr: "Basculez l’entrée ou les entrées. À chaque fois, un seul côté relie la sortie, soit à la ligne d’alimentation, soit à la masse.",
      }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }} role="tablist">
        {CMOS_KINDS.map((k) => (
          <button key={k} role="tab" aria-selected={k === kind} className={k === kind ? "btn primary" : "btn"} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 600 380"
        width="100%"
        style={{ maxWidth: 600 }}
        role="img"
        aria-label={t({
          en: `CMOS ${kind} gate. ${expr} = ${bit(state.out)}. The output is connected to ${state.out ? "the power line" : "ground"}.`,
          ja: `CMOSの${kind}ゲート。${expr} = ${bit(state.out)}。出力は${state.out ? "電源線" : "グラウンド"}につながっています。`,
          fr: `Porte ${kind} en CMOS. ${expr} = ${bit(state.out)}. La sortie est reliée ${state.out ? "à la ligne d’alimentation" : "à la masse"}.`,
        })}
      >
        <line x1={130} x2={470} y1={RAIL_TOP} y2={RAIL_TOP} strokeWidth={5} style={{ stroke: "var(--accent)" }} />
        <text x={20} y={RAIL_TOP + 5} fontSize={13} fontWeight={700} style={{ fill: "var(--accent)" }}>
          <T en="power line, 1 V" ja="電源線 1 V" fr="alim., 1 V" />
        </text>
        <line x1={130} x2={470} y1={RAIL_BOTTOM} y2={RAIL_BOTTOM} strokeWidth={5} style={{ stroke: "var(--muted)" }} />
        <text x={20} y={RAIL_BOTTOM + 5} fontSize={13} fontWeight={700} style={{ fill: "var(--muted)" }}>
          <T en="ground, 0 V" ja="グラウンド 0 V" fr="masse, 0 V" />
        </text>
        <text x={20} y={110} fontSize={12} style={{ fill: "var(--muted)" }}>
          <T en="pMOS side" ja="pMOS側" fr="côté pMOS" />
        </text>
        <text x={20} y={262} fontSize={12} style={{ fill: "var(--muted)" }}>
          <T en="nMOS side" ja="nMOS側" fr="côté nMOS" />
        </text>

        {layout.segments.map((s) => (
          <Wire key={s.d} d={s.d} on={live(s, state)} width={4} />
        ))}
        <Wire d={`M${OUT.x} ${OUT.y} H468`} on={state.out} width={4} />
        <circle cx={OUT.x} cy={OUT.y} r={6} style={{ fill: state.out ? "var(--accent)" : "var(--text)", transition: "fill .3s" }} />
        <text x={OUT.x + 60} y={OUT.y + 22} fontSize={12} style={{ fill: "var(--muted)" }}>
          <T en="output wire" ja="出力の配線" fr="fil de sortie" />
        </text>
        <Led at={{ x: 500, y: OUT.y }} on={state.out} label={t({ en: "output", ja: "出力", fr: "sortie" })} />

        {gate.pullUp.fets.map((f, i) => (
          <FetSwitch key={`u${i}`} spot={layout.up[i]!} label={`pMOS ${f.input.toUpperCase()}`} onAt={ON_AT.pmos} conducts={state.up.fets[i]!} />
        ))}
        {gate.pullDown.fets.map((f, i) => (
          <FetSwitch key={`d${i}`} spot={layout.down[i]!} label={`nMOS ${f.input.toUpperCase()}`} onAt={ON_AT.nmos} conducts={state.down.fets[i]!} />
        ))}
      </svg>
      <div className="controls" style={{ gap: 16 }}>
        {gate.inputs.map((name) => (
          <BitSwitch key={name} label={name.toUpperCase()} value={inputs[name]} onToggle={() => setInputs((cur) => ({ ...cur, [name]: !cur[name] }))} />
        ))}
        <div style={{ fontFamily: "var(--mono)", fontSize: "1.05rem" }}>
          {expr} = <strong style={{ color: state.out ? "var(--accent)" : "var(--muted)" }}>{bit(state.out)}</strong>
        </div>
      </div>
      <p style={{ margin: "12px 0 0", minHeight: "3.4em" }}>{t(CAPTION[state.out ? "high" : "low"])}</p>
    </Stage>
  );
}
