import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { Dot, GateSymbol, Wire, gatePorts, type Box, type Point } from "../gates/svg";
import {
  D_LATCH_START,
  FLIP_FLOP_IDLE,
  FLIP_FLOP_START,
  benchStep,
  dLatchStep,
  flipFlopCounter,
  flipFlopStep,
  isIdle,
  latchAdds,
  latchCounter,
  settle,
  type Bench,
  type DLatchInputs,
  type DLatchWires,
  type FlipFlopInputs,
  type FlipFlopWires,
} from "./flipflop";
import { Padlock, Pin, Pulse } from "./parts";

type Tab = "latch" | "flipflop" | "edge";

/** How long the demo's adder takes per sum. A real one takes well under a nanosecond. */
const ADDER_MS = 250;

const TABS: readonly { id: Tab; label: Bi; hint: Bi }[] = [
  {
    id: "latch",
    label: { en: "D latch", ja: "Dラッチ", fr: "Verrou D" },
    hint: {
      en: "Switch E to 1, then flip D and watch Q follow, one gate delay per step. Then switch E to 0 and flip D again. Q stays the same.",
      ja: "Eを1にしてからDを切り替え、Qが1ゲート遅延ずつ追いつくようすを見ましょう。次にEを0にしてDを切り替えても、Qは変わりません。",
      fr: "Mettez E à 1, puis basculez D et regardez Q suivre, un délai de porte par étape. Mettez ensuite E à 0 et basculez D de nouveau. Q ne change pas.",
    },
  },
  {
    id: "flipflop",
    label: { en: "Flip-flop", ja: "フリップフロップ", fr: "Bascule" },
    hint: {
      en: "Press One tick to copy D into Q. Then switch CLK to 1 and flip D a few times. Q does not change.",
      ja: "「1ティック」を押すと、DがQに写されます。次にCLKを1にして、Dを何度か切り替えてみましょう。Qは変わりません。",
      fr: "Appuyez sur « Un tic » pour copier D dans Q. Mettez ensuite CLK à 1 et basculez D plusieurs fois. Q ne change pas.",
    },
  },
  {
    id: "edge",
    label: { en: "Why the edge matters", ja: "立ち上がりが大事なわけ", fr: "Pourquoi le front compte" },
    hint: {
      en: `Hold the clock button for about 2 seconds, then let go. The demo slows the adder down to ${ADDER_MS / 1000} s per sum so you can watch each pass.`,
      ja: `クロックのボタンを2秒ほど押し続けてから離しましょう。1周ずつ見えるように、このデモの加算器は1回の足し算に${ADDER_MS / 1000}秒かけています。`,
      fr: `Maintenez le bouton d’horloge environ 2 secondes, puis relâchez-le. La démo ralentit l’additionneur à ${(ADDER_MS / 1000).toLocaleString("fr")} s par somme pour que vous puissiez suivre chaque passage.`,
    },
  },
];

export function FlipFlopLab() {
  const t = useT();
  const [tab, setTab] = useState<Tab>("latch");
  const current = TABS.find((x) => x.id === tab)!;
  return (
    <Stage title={{ en: "Inside a flip-flop", ja: "フリップフロップの中身", fr: "À l’intérieur d’une bascule" }} hint={current.hint}>
      <div className="controls mem-tabs" role="tablist">
        {TABS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === tab}
            className={x.id === tab ? "btn primary" : "btn"}
            onClick={() => setTab(x.id)}
          >
            {t(x.label)}
          </button>
        ))}
      </div>
      {tab === "latch" && <DLatchTab />}
      {tab === "flipflop" && <FlipFlopTab />}
      {tab === "edge" && <EdgeTab />}
    </Stage>
  );
}

const LATCH_MS = 300;

const AND_S: Box = { x: 236, y: 26, w: 80, h: 60 };
const AND_R: Box = { x: 236, y: 150, w: 80, h: 60 };
const andS = gatePorts("AND", AND_S);
const andR = gatePorts("AND", AND_R);
const [sFromD, sFromE] = andS.inputs as [Point, Point];
const [rFromE, rFromNotD] = andR.inputs as [Point, Point];
const NOT_D: Box = { x: 128, y: rFromNotD.y - 20, w: 56, h: 40 };
const notD = gatePorts("NOT", NOT_D);
const D_PIN: Point = { x: 26, y: sFromD.y };
const E_PIN: Point = { x: 26, y: 118 };
const D_SPLIT = 122;
const E_SPLIT = 206;
const SR: Box = { x: 396, y: 26, w: 130, h: 184 };
const SR_LOOP: Box = { x: SR.x + 30, y: 136, w: 70, h: 34 };
const LATCH_Q: Point = { x: 568, y: SR.y + SR.h / 2 };

const D_WIRES = {
  d: `M${D_PIN.x + 13} ${sFromD.y} H${sFromD.x}`,
  dDown: `M${D_SPLIT} ${sFromD.y} V${notD.inputs[0]!.y} H${notD.inputs[0]!.x}`,
  notD: `M${notD.output.x} ${rFromNotD.y} H${rFromNotD.x}`,
  e: `M${E_PIN.x + 13} ${E_PIN.y} H${E_SPLIT} V${sFromE.y} H${sFromE.x}`,
  eDown: `M${E_SPLIT} ${E_PIN.y} V${rFromE.y} H${rFromE.x}`,
  s: `M${andS.output.x} ${andS.output.y} H${SR.x}`,
  r: `M${andR.output.x} ${andR.output.y} H${SR.x}`,
  q: `M${SR.x + SR.w} ${LATCH_Q.y} H${LATCH_Q.x - 18}`,
};

function OutLed({ at, on, label }: { at: Point; on: boolean; label: string }) {
  return (
    <g>
      <motion.g animate={{ scale: on ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.35 }}>
        <circle
          cx={at.x}
          cy={at.y}
          r={18}
          strokeWidth={3}
          style={{
            fill: on ? "color-mix(in srgb, var(--accent) 30%, var(--panel))" : "var(--off)",
            stroke: on ? "var(--accent)" : "var(--line)",
            filter: on ? "drop-shadow(0 0 10px var(--accent))" : "none",
            transition: "fill .3s, stroke .3s, filter .3s",
          }}
        />
      </motion.g>
      <text x={at.x} y={at.y + 6} textAnchor="middle" fontSize={17} fontWeight={800} style={{ fill: on ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}>
        {on ? 1 : 0}
      </text>
      <text x={at.x} y={at.y - 27} textAnchor="middle" fontSize={13} fontWeight={800} style={{ fill: "var(--muted)" }}>
        {label}
      </text>
    </g>
  );
}

function SrBlock({ q }: { q: boolean }) {
  const t = useT();
  const reduce = useReducedMotion();
  const cx = SR.x + SR.w / 2;
  const sub = t({ en: ["the loop from", "the stage above"], ja: ["上のステージの", "ループ"], fr: ["la boucle", "ci-dessus"] });
  return (
    <g>
      <rect x={SR.x} y={SR.y} width={SR.w} height={SR.h} rx={14} strokeWidth={2.5} style={{ fill: "var(--panel-2)", stroke: q ? "var(--accent)" : "var(--accent-2)", transition: "stroke .3s" }} />
      <text x={SR.x + 8} y={andS.output.y + 4} fontSize={12} fontWeight={700} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
        S
      </text>
      <text x={SR.x + 8} y={andR.output.y + 4} fontSize={12} fontWeight={700} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
        R
      </text>
      <text x={SR.x + SR.w - 8} y={LATCH_Q.y + 4} textAnchor="end" fontSize={12} fontWeight={700} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
        Q
      </text>
      <text x={cx} y={SR.y + 50} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
        {t({ en: "SR latch", ja: "SRラッチ", fr: "Verrou SR" })}
      </text>
      {sub.map((line, i) => (
        <text key={i} x={cx} y={SR.y + 70 + i * 15} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)" }}>
          {line}
        </text>
      ))}
      <g style={{ color: q ? "var(--accent)" : "var(--off)", transition: "color .3s" }}>
        <rect x={SR_LOOP.x} y={SR_LOOP.y} width={SR_LOOP.w} height={SR_LOOP.h} rx={12} fill="none" stroke="currentColor" strokeWidth={3} />
        {q && !reduce && (
          <motion.rect
            x={SR_LOOP.x}
            y={SR_LOOP.y}
            width={SR_LOOP.w}
            height={SR_LOOP.h}
            rx={12}
            fill="none"
            stroke="var(--text)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="1 14"
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: -30 }}
            transition={{ duration: 0.8, ease: "linear", repeat: Infinity }}
          />
        )}
      </g>
      <text x={cx} y={SR_LOOP.y + SR_LOOP.h / 2 + 6} textAnchor="middle" fontSize={17} fontWeight={800} style={{ fill: q ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}>
        {q ? 1 : 0}
      </text>
    </g>
  );
}

function WireLabel({ x, y, on, children, anchor = "middle" }: { x: number; y: number; on: boolean; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={13} fontWeight={700} style={{ fill: on ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)", transition: "fill .3s" }}>
      {children}
    </text>
  );
}

function latchStatus(bench: Bench<DLatchWires, DLatchInputs>, moving: boolean, delays: number | null): Bi {
  const q = Number(bench.wires.latch.q);
  if (moving)
    return {
      en: "The change is moving through the gates, one gate delay per step.",
      ja: "変化がゲートを1つずつ伝わっています。1ステップが1ゲート遅延です。",
      fr: "Le changement traverse les portes, un délai de porte par étape.",
    };
  const took: Required<Bi> = delays ? { en: ` That change took ${delays} gate delay${delays === 1 ? "" : "s"}.`, ja: `この変化には${delays}ゲート遅延かかりました。`, fr: ` Ce changement a pris ${delays} délai${delays > 1 ? "s" : ""} de porte.` } : { en: "", ja: "", fr: "" };
  if (bench.inputs.e)
    return {
      en: `E = 1, so the latch is open. Q follows D, and Q is now ${q}.${took.en}`,
      ja: `E = 1 なので、ラッチは開いています。QはDに従い、いまQ = ${q} です。${took.ja}`,
      fr: `E = 1, donc le verrou est ouvert. Q suit D, et Q vaut maintenant ${q}.${took.fr}`,
    };
  return {
    en: `E = 0, so both AND gates output 0. S and R stay 0, and the latch holds Q = ${q} however D changes.${took.en}`,
    ja: `E = 0 なので、2つのANDゲートはどちらも0を出力します。SとRは0のままなので、Dがどう変わっても、ラッチはQ = ${q} を保ちます。${took.ja}`,
    fr: `E = 0, donc les deux portes AND sortent 0. S et R restent à 0, et le verrou garde Q = ${q} quelle que soit la valeur de D.${took.fr}`,
  };
}

function DLatchTab() {
  const t = useT();
  const [want, setWant] = useState<DLatchInputs>({ d: false, e: false });
  const [bench, setBench] = useState<Bench<DLatchWires, DLatchInputs>>({ wires: D_LATCH_START, inputs: want });
  const [delays, setDelays] = useState<number | null>(null);
  const moving = !isIdle(dLatchStep, bench, want);

  useTicker(moving, LATCH_MS, () => {
    const next = benchStep(dLatchStep, bench, want);
    if (next.inputs !== bench.inputs) setDelays(settle(dLatchStep, bench.wires, next.inputs).delays);
    setBench(next);
  });

  const { wires, inputs } = bench;
  const q = wires.latch.q;
  return (
    <>
      <svg viewBox="0 0 600 240" width={600} role="img" aria-label={t({ en: `D latch, D = ${Number(inputs.d)}, E = ${Number(inputs.e)}, Q = ${Number(q)}`, ja: `Dラッチ。D = ${Number(inputs.d)}、E = ${Number(inputs.e)}、Q = ${Number(q)}`, fr: `Verrou D, D = ${Number(inputs.d)}, E = ${Number(inputs.e)}, Q = ${Number(q)}` })}>
        <Wire d={D_WIRES.d} on={inputs.d} />
        <Wire d={D_WIRES.dDown} on={inputs.d} />
        <Wire d={D_WIRES.notD} on={wires.notD} />
        <Wire d={D_WIRES.e} on={inputs.e} />
        <Wire d={D_WIRES.eDown} on={inputs.e} />
        <Wire d={D_WIRES.s} on={wires.s} />
        <Wire d={D_WIRES.r} on={wires.r} />
        <Wire d={D_WIRES.q} on={q} />
        <Dot at={{ x: D_SPLIT, y: sFromD.y }} on={inputs.d} />
        <Dot at={{ x: E_SPLIT, y: E_PIN.y }} on={inputs.e} />
        <GateSymbol kind="AND" box={AND_S} on={wires.s} />
        <GateSymbol kind="AND" box={AND_R} on={wires.r} />
        <GateSymbol kind="NOT" box={NOT_D} on={wires.notD} />
        <WireLabel x={356} y={andS.output.y - 10} on={wires.s}>
          S
        </WireLabel>
        <WireLabel x={356} y={andR.output.y - 10} on={wires.r}>
          R
        </WireLabel>
        <WireLabel x={AND_S.x + AND_S.w / 2} y={16} on={wires.s}>
          S = D AND E
        </WireLabel>
        <WireLabel x={AND_R.x + AND_R.w / 2} y={232} on={wires.r}>
          R = (NOT D) AND E
        </WireLabel>
        <Pin at={D_PIN} on={inputs.d} label="D" />
        <Pin at={E_PIN} on={inputs.e} label={t({ en: "E (enable)", ja: "E（イネーブル）", fr: "E (activation)" })} />
        <SrBlock q={q} />
        <OutLed at={LATCH_Q} on={q} label="Q" />
      </svg>
      <div className="controls">
        <BitSwitch label="D" value={want.d} onToggle={() => setWant({ ...want, d: !want.d })} />
        <BitSwitch label="E" value={want.e} onToggle={() => setWant({ ...want, e: !want.e })} />
      </div>
      <p className="mem-status" aria-live="polite">
        {t(latchStatus(bench, moving, delays))}
      </p>
    </>
  );
}

const FF_MS = 200;
const HISTORY = 40;
const PULSE_STEPS = 8;
const IDLE_STEPS = 24;

const FIRST: Box = { x: 126, y: 22, w: 150, h: 120 };
const SECOND: Box = { x: 362, y: 22, w: 150, h: 120 };
const PORT_D = 52;
const PORT_E = 116;
const FF_D_PIN: Point = { x: 26, y: PORT_D };
const CLK_PIN: Point = { x: 26, y: 176 };
const CLK_SPLIT = 50;
const CLK_BEND = 322;
const NOT_CLK: Box = { x: 62, y: PORT_E - 20, w: 52, h: 40 };
const notClk = gatePorts("NOT", NOT_CLK);
const FF_Q: Point = { x: 562, y: PORT_D };

const FF_WIRES = {
  d: `M${FF_D_PIN.x + 13} ${PORT_D} H${FIRST.x}`,
  mid: `M${FIRST.x + FIRST.w} ${PORT_D} H${SECOND.x}`,
  q: `M${SECOND.x + SECOND.w} ${PORT_D} H${FF_Q.x - 18}`,
  clk: `M${CLK_PIN.x + 13} ${CLK_PIN.y} H${CLK_BEND} V${PORT_E} H${SECOND.x}`,
  clkUp: `M${CLK_SPLIT} ${CLK_PIN.y} V${PORT_E} H${notClk.inputs[0]!.x}`,
  notClk: `M${notClk.output.x} ${PORT_E} H${FIRST.x}`,
};

function LatchBlock({ box, title, open, q }: { box: Box; title: string; open: boolean; q: boolean }) {
  const t = useT();
  const cx = box.x + box.w / 2;
  const mono = { fill: "var(--muted)", fontFamily: "var(--mono)" };
  return (
    <g>
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={14}
        strokeWidth={open ? 3 : 2.5}
        style={{ fill: "var(--panel-2)", stroke: open ? "var(--accent)" : "var(--line)", transition: "stroke .3s" }}
      />
      <text x={cx} y={box.y + 22} textAnchor="middle" fontSize={15} fontWeight={800} style={{ fill: "var(--text)" }}>
        {title}
      </text>
      <text x={box.x + 8} y={PORT_D + 4} fontSize={12} fontWeight={700} style={mono}>
        D
      </text>
      <text x={box.x + 8} y={PORT_E + 4} fontSize={12} fontWeight={700} style={mono}>
        E
      </text>
      <text x={box.x + box.w - 8} y={PORT_D + 4} textAnchor="end" fontSize={12} fontWeight={700} style={mono}>
        Q
      </text>
      <Padlock at={{ x: cx - 26, y: box.y + 58 }} open={open} scale={1.4} />
      <text x={cx + 20} y={box.y + 72} textAnchor="middle" fontSize={30} fontWeight={800} style={{ fill: q ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)", transition: "fill .3s" }}>
        {q ? 1 : 0}
      </text>
      <text x={cx} y={box.y + 96} textAnchor="middle" fontSize={14} fontWeight={800} style={{ fill: open ? "var(--accent)" : "var(--warn)" }}>
        {open ? t({ en: "open", ja: "開いている", fr: "ouvert" }) : t({ en: "closed", ja: "閉じている", fr: "fermé" })}
      </text>
      <text x={cx} y={box.y + 112} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)" }}>
        {open ? t({ en: "Q follows its input", ja: "Qが入力に従う", fr: "Q suit son entrée" }) : t({ en: "Q holds its bit", ja: "Qを保持", fr: "Q garde son bit" })}
      </text>
    </g>
  );
}

type Sample = { d: boolean; clk: boolean; firstQ: boolean; q: boolean };

const sampleOf = ({ wires, inputs }: Bench<FlipFlopWires, FlipFlopInputs>): Sample => ({
  d: inputs.d,
  clk: inputs.clk,
  firstQ: wires.first.latch.q,
  q: wires.second.latch.q,
});

const sameSample = (a: Sample, b: Sample) => a.d === b.d && a.clk === b.clk && a.firstQ === b.firstQ && a.q === b.q;

const ROWS: readonly { key: keyof Sample; label: Bi; color: string }[] = [
  { key: "d", label: { en: "D", ja: "D", fr: "D" }, color: "var(--electron)" },
  { key: "clk", label: { en: "CLK", ja: "CLK", fr: "CLK" }, color: "var(--accent-2)" },
  { key: "firstQ", label: { en: "first Q", ja: "1つ目のQ", fr: "premier Q" }, color: "var(--warn)" },
  { key: "q", label: { en: "Q", ja: "Q", fr: "Q" }, color: "var(--accent)" },
];
const SCOPE_X0 = 92;
const SCOPE_X1 = 592;
const ROW_GAP = 40;
const ROW_Y0 = 22;
const LEVEL = 11;
const DX = (SCOPE_X1 - SCOPE_X0) / HISTORY;

function Scope({ trace }: { trace: readonly Sample[] }) {
  const t = useT();
  const offset = HISTORY - trace.length;
  const x = (k: number) => SCOPE_X0 + (offset + k) * DX;
  const edges = trace.flatMap((s, k) => (k > 0 && s.clk && !trace[k - 1]!.clk ? [k] : []));
  const badgeY = ROW_Y0 + ROW_GAP * 2.5;
  return (
    <svg
      viewBox="0 0 600 176"
      width={600}
      className="mem-scope"
      role="img"
      aria-label={t({ en: `Timing diagram of the last ${HISTORY} gate delays`, ja: `直近${HISTORY}ゲート遅延ぶんのタイミング図`, fr: `Chronogramme des ${HISTORY} derniers délais de porte` })}
    >
      {ROWS.map((row, r) => {
        const y = ROW_Y0 + r * ROW_GAP;
        const level = (v: boolean) => (v ? y - LEVEL : y + LEVEL);
        let d = "";
        trace.forEach((s, k) => {
          const v = s[row.key];
          d += k === 0 ? `M${x(0)} ${level(v)}` : ` V${level(v)}`;
          d += ` H${x(k + 1)}`;
        });
        return (
          <g key={row.key}>
            <text x={0} y={y + 5} fontSize={14} fontWeight={800} style={{ fill: row.color }}>
              {t(row.label)}
            </text>
            <line x1={SCOPE_X0} x2={SCOPE_X1} y1={y + LEVEL} y2={y + LEVEL} style={{ stroke: "var(--line)" }} strokeWidth={1} />
            <path d={d} fill="none" strokeWidth={2.5} strokeLinejoin="round" style={{ stroke: row.color }} />
          </g>
        );
      })}
      {edges.map((k) => (
        <g key={k}>
          <line x1={x(k)} x2={x(k)} y1={4} y2={170} strokeDasharray="3 4" strokeWidth={1.5} style={{ stroke: "var(--text)", opacity: 0.55 }} />
          <circle cx={x(k)} cy={badgeY} r={8} strokeWidth={2} style={{ fill: "var(--panel)", stroke: "var(--accent)" }} />
          <text x={x(k)} y={badgeY + 4} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: "var(--accent)", fontFamily: "var(--mono)" }}>
            {trace[k]!.d ? 1 : 0}
          </text>
        </g>
      ))}
    </svg>
  );
}

function flipFlopStatus(bench: Bench<FlipFlopWires, FlipFlopInputs>, trace: readonly Sample[]): Bi {
  const q = Number(bench.wires.second.latch.q);
  if (!bench.inputs.clk)
    return {
      en: `CLK = 0. The first latch is open and follows D. The second latch is closed, so Q holds ${q}.`,
      ja: `CLK = 0 です。1つ目のラッチは開いていて、Dに従います。2つ目のラッチは閉じているので、Qは${q}を保ちます。`,
      fr: `CLK = 0. Le premier verrou est ouvert et suit D. Le second est fermé, donc Q garde ${q}.`,
    };
  let rise = -1;
  trace.forEach((s, k) => {
    if (k > 0 && s.clk && !trace[k - 1]!.clk) rise = k;
  });
  const wiggles = rise < 0 ? 0 : trace.slice(rise + 1).filter((s, k) => s.d !== trace[rise + k]!.d).length;
  const base: Required<Bi> = {
    en: `CLK = 1. At the rising edge the first latch closed with the value D had, and the second latch opened to pass it on to Q.`,
    ja: `CLK = 1 です。クロックの立ち上がりで、1つ目のラッチはそのときのDの値を持ったまま閉じ、2つ目のラッチが開いてその値をQへ渡しました。`,
    fr: `CLK = 1. Au front montant, le premier verrou s’est fermé sur la valeur qu’avait D, et le second s’est ouvert pour la transmettre à Q.`,
  };
  if (wiggles === 0) return base;
  return {
    en: `${base.en} Since then D changed ${wiggles} time${wiggles === 1 ? "" : "s"}, and Q stayed ${q}.`,
    ja: `${base.ja}それからDは${wiggles}回変わりましたが、Qは${q}のままです。`,
    fr: `${base.fr} Depuis, D a changé ${wiggles} fois, et Q est resté à ${q}.`,
  };
}

function FlipFlopTab() {
  const t = useT();
  const [want, setWant] = useState<FlipFlopInputs>(FLIP_FLOP_IDLE);
  const [bench, setBench] = useState<Bench<FlipFlopWires, FlipFlopInputs>>({ wires: FLIP_FLOP_START, inputs: FLIP_FLOP_IDLE });
  const [trace, setTrace] = useState<readonly Sample[]>(() => Array.from({ length: HISTORY }, () => sampleOf(bench)));
  const [quiet, setQuiet] = useState(IDLE_STEPS);
  const [pulse, setPulse] = useState(0);
  const running = quiet < IDLE_STEPS || pulse > 0 || !isIdle(flipFlopStep, bench, want);

  useTicker(running, FF_MS, () => {
    const next = benchStep(flipFlopStep, bench, want);
    const sample = sampleOf(next);
    setBench(next);
    setTrace([...trace, sample].slice(-HISTORY));
    setQuiet(sameSample(sample, trace[trace.length - 1]!) ? quiet + 1 : 0);
    if (pulse > 0 && next.inputs.clk) {
      setPulse(pulse - 1);
      if (pulse === 1) setWant({ ...want, clk: false });
    }
  });

  const change = (w: FlipFlopInputs) => {
    setWant(w);
    setQuiet(0);
  };
  const { wires, inputs } = bench;
  const q = wires.second.latch.q;
  return (
    <>
      <svg viewBox="0 0 600 196" width={600} role="img" aria-label={t({ en: `Flip-flop, D = ${Number(inputs.d)}, CLK = ${Number(inputs.clk)}, Q = ${Number(q)}`, ja: `フリップフロップ。D = ${Number(inputs.d)}、CLK = ${Number(inputs.clk)}、Q = ${Number(q)}`, fr: `Bascule, D = ${Number(inputs.d)}, CLK = ${Number(inputs.clk)}, Q = ${Number(q)}` })}>
        <Wire d={FF_WIRES.d} on={inputs.d} />
        <Wire d={FF_WIRES.mid} on={wires.first.latch.q} />
        <Wire d={FF_WIRES.q} on={q} />
        <Wire d={FF_WIRES.clk} on={inputs.clk} />
        <Wire d={FF_WIRES.clkUp} on={inputs.clk} />
        <Wire d={FF_WIRES.notClk} on={wires.notClk} />
        <Dot at={{ x: CLK_SPLIT, y: CLK_PIN.y }} on={inputs.clk} />
        <GateSymbol kind="NOT" box={NOT_CLK} on={wires.notClk} />
        <LatchBlock box={FIRST} title={t({ en: "first latch", ja: "1つ目のラッチ", fr: "premier verrou" })} open={wires.notClk} q={wires.first.latch.q} />
        <LatchBlock box={SECOND} title={t({ en: "second latch", ja: "2つ目のラッチ", fr: "second verrou" })} open={inputs.clk} q={q} />
        <Pin at={FF_D_PIN} on={inputs.d} label="D" />
        <Pin at={CLK_PIN} on={inputs.clk} label="CLK" />
        <OutLed at={FF_Q} on={q} label="Q" />
      </svg>
      <div className="controls">
        <BitSwitch label="D" value={want.d} onToggle={() => change({ ...want, d: !want.d })} />
        <BitSwitch
          label="CLK"
          value={want.clk}
          onToggle={() => {
            setPulse(0);
            change({ ...want, clk: !want.clk });
          }}
        />
        <motion.button
          type="button"
          className="btn primary"
          whileTap={{ scale: 0.94 }}
          disabled={want.clk || inputs.clk}
          onClick={() => {
            setPulse(PULSE_STEPS);
            change({ ...want, clk: true });
          }}
        >
          {t({ en: "⏱ One tick", ja: "⏱ 1ティック", fr: "⏱ Un tic" })}
        </motion.button>
      </div>
      <p className="mem-status" aria-live="polite">
        {t(flipFlopStatus(bench, trace))}
      </p>
      <Scope trace={trace} />
      <p className="mem-legend">
        {t({
          en: "Each dashed line marks a rising edge of the clock. Its badge shows the value D had at that instant, which Q then keeps.",
          ja: "破線はクロックの立ち上がりです。丸の中の数字は、その瞬間のDの値です。Qはこの値を保ちます。",
          fr: "Chaque ligne pointillée marque un front montant de l’horloge. Son badge montre la valeur qu’avait D à cet instant, valeur que Q garde ensuite.",
        })}
      </p>
    </>
  );
}

type Counts = { latch: number; flipFlop: number; presses: number; latchAdded: number };
const ZERO: Counts = { latch: 0, flipFlop: 0, presses: 0, latchAdded: 0 };

const REG: Box = { x: 46, y: 40, w: 116, h: 84 };
const ADDER: Box = { x: 202, y: 57, w: 62, h: 50 };
const LOOP_Y = REG.y + REG.h / 2;
const LOOP_BOTTOM = 158;
const LOOP_RIGHT = 286;
const LOOP_LEFT = 16;
const LOCK: Point = { x: 29, y: LOOP_Y };
const LOOP_ROUTE: readonly Point[] = [
  { x: REG.x + REG.w, y: LOOP_Y },
  { x: LOOP_RIGHT, y: LOOP_Y },
  { x: LOOP_RIGHT, y: LOOP_BOTTOM },
  { x: LOOP_LEFT, y: LOOP_BOTTOM },
  { x: LOOP_LEFT, y: LOOP_Y },
  { x: REG.x, y: LOOP_Y },
];
const FEEDBACK = `M${ADDER.x + ADDER.w} ${LOOP_Y} H${LOOP_RIGHT} V${LOOP_BOTTOM} H${LOOP_LEFT} V${LOOP_Y} H${REG.x}`;

const bin8 = (n: number) => n.toString(2).padStart(8, "0").replace(/(\d{4})(\d{4})/, "$1 $2");

function CounterLoop({ kind, value, held, presses }: { kind: "latch" | "flipFlop"; value: number; held: boolean; presses: number }) {
  const t = useT();
  const forever = kind === "latch";
  const open = forever && held;
  const next = flipFlopCounter(value);
  const cx = REG.x + REG.w / 2;
  return (
    <svg viewBox="0 0 300 176" width={300} role="img" aria-label={t({ en: `Register value ${value}`, ja: `レジスタの値 ${value}`, fr: `Valeur du registre ${value}` })}>
      <Wire d={`M${REG.x + REG.w} ${LOOP_Y} H${ADDER.x}`} on={open} width={4} />
      <Wire d={FEEDBACK} on={open} width={4} />
      {presses > 0 && (forever ? held : true) && (
        <Pulse key={`pulse-${presses}`} route={forever ? LOOP_ROUTE : LOOP_ROUTE.slice(0, -1)} seconds={ADDER_MS / 1000} forever={forever} on />
      )}
      {presses > 0 && !forever && (
        <motion.rect
          key={`flash-${presses}`}
          x={REG.x - 5}
          y={REG.y - 5}
          width={REG.w + 10}
          height={REG.h + 10}
          rx={15}
          fill="none"
          strokeWidth={3}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{ stroke: "var(--accent)" }}
        />
      )}
      <rect x={ADDER.x} y={ADDER.y} width={ADDER.w} height={ADDER.h} rx={10} strokeWidth={2.5} style={{ fill: "var(--panel-2)", stroke: "var(--accent-2)" }} />
      <text x={ADDER.x + ADDER.w / 2} y={ADDER.y + ADDER.h / 2 + 7} textAnchor="middle" fontSize={20} fontWeight={800} style={{ fill: "var(--accent-2)", fontFamily: "var(--mono)" }}>
        +1
      </text>
      <text x={ADDER.x + ADDER.w / 2} y={ADDER.y - 8} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: "var(--muted)" }}>
        {t({ en: "adder", ja: "加算器", fr: "additionneur" })}
      </text>
      <rect x={REG.x} y={REG.y} width={REG.w} height={REG.h} rx={12} strokeWidth={open ? 3 : 2.5} style={{ fill: "var(--panel-2)", stroke: open ? "var(--accent)" : "var(--line)", transition: "stroke .2s" }} />
      <text x={cx} y={REG.y - 8} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: "var(--muted)" }}>
        {t({ en: "register", ja: "レジスタ", fr: "registre" })}
      </text>
      <motion.text
        key={value}
        x={cx}
        y={REG.y + 46}
        textAnchor="middle"
        fontSize={32}
        fontWeight={800}
        initial={{ opacity: 0.4, scale: 1.25 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        style={{ fill: "var(--accent)", fontFamily: "var(--mono)", transformBox: "fill-box", transformOrigin: "center" }}
      >
        {value}
      </motion.text>
      <text x={cx} y={REG.y + 70} textAnchor="middle" fontSize={13} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
        {bin8(value)}
      </text>
      <circle cx={LOCK.x} cy={LOCK.y} r={12} style={{ fill: "var(--panel-2)" }} />
      <Padlock at={{ x: LOCK.x, y: LOCK.y - 4 }} open={open} />
      <text x={(LOOP_LEFT + LOOP_RIGHT) / 2} y={LOOP_BOTTOM - 9} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: open ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}>
        D = {next}
      </text>
    </svg>
  );
}

function EdgeTab() {
  const t = useT();
  const [counts, setCounts] = useState<Counts>(ZERO);
  const [held, setHeld] = useState<{ since: number; latchStart: number } | null>(null);
  const [now, setNow] = useState(0);

  useTicker(held !== null, 40, () => setNow(performance.now()));

  const heldMs = held ? Math.max(0, now - held.since) : 0;
  const latchValue = held ? latchCounter(held.latchStart, heldMs, ADDER_MS) : counts.latch;
  const latchAdded = counts.latchAdded + (held ? latchAdds(heldMs, ADDER_MS) : 0);

  const press = () => {
    if (held) return;
    const at = performance.now();
    setHeld({ since: at, latchStart: counts.latch });
    setNow(at);
    setCounts({ ...counts, flipFlop: flipFlopCounter(counts.flipFlop), presses: counts.presses + 1 });
  };
  const release = () => {
    if (!held) return;
    const ms = performance.now() - held.since;
    setCounts({ ...counts, latch: latchCounter(held.latchStart, ms, ADDER_MS), latchAdded: counts.latchAdded + latchAdds(ms, ADDER_MS) });
    setHeld(null);
  };
  const isClockKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  let status: Bi = {
    en: "CLK = 0. Both counters start at 0. Hold the clock button down for about 2 seconds, then let go.",
    ja: "CLK = 0 です。どちらのカウンタも0から始まります。クロックのボタンを2秒ほど押し続けてから離しましょう。",
    fr: "CLK = 0. Les deux compteurs partent de 0. Maintenez le bouton d’horloge enfoncé environ 2 secondes, puis relâchez-le.",
  };
  if (held)
    status = {
      en: "CLK = 1. The latch is open, so each new sum flows straight back into the adder and gets added to again. The flip-flop took one snapshot at the rising edge, and its input is now locked.",
      ja: "CLK = 1 です。ラッチは開いているので、新しい和がそのまま加算器に戻り、また1が足されます。フリップフロップはクロックの立ち上がりで1回だけ値を写し取り、いまは入力を閉じています。",
      fr: "CLK = 1. Le verrou est ouvert, donc chaque nouvelle somme repart directement dans l’additionneur, qui lui ajoute encore 1. La bascule a pris un seul instantané, au front montant, et son entrée est maintenant bloquée.",
    };
  else if (counts.presses > 0)
    status = {
      en: `You pressed the clock ${counts.presses} time${counts.presses === 1 ? "" : "s"}. The flip-flop counter went up by ${counts.presses}. The latch counter went up by ${latchAdded}, once for every trip around the loop while the clock was 1.`,
      ja: `クロックを${counts.presses}回押しました。フリップフロップのカウンタは${counts.presses}増えました。ラッチのカウンタは${latchAdded}増えました。クロックが1の間、ループを1周するたびに1ずつ増えたからです。`,
      fr: `Vous avez actionné l’horloge ${counts.presses} fois. Le compteur à bascule a augmenté de ${counts.presses}. Le compteur à verrou a augmenté de ${latchAdded}, une fois par tour de boucle pendant que l’horloge valait 1.`,
    };

  return (
    <>
      <div className="mem-counters">
        <div className="mem-counter">
          <div className="mem-counter-title">{t({ en: "Register built from a latch", ja: "ラッチでできたレジスタ", fr: "Registre fait d’un verrou" })}</div>
          <CounterLoop kind="latch" value={latchValue} held={held !== null} presses={counts.presses} />
        </div>
        <div className="mem-counter">
          <div className="mem-counter-title">{t({ en: "Register built from a flip-flop", ja: "フリップフロップでできたレジスタ", fr: "Registre fait d’une bascule" })}</div>
          <CounterLoop kind="flipFlop" value={counts.flipFlop} held={held !== null} presses={counts.presses} />
        </div>
      </div>
      <div className="controls">
        <button
          type="button"
          className={held ? "btn primary mem-hold" : "btn mem-hold"}
          aria-pressed={held !== null}
          onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if (!isClockKey(e)) return;
            e.preventDefault();
            if (!e.repeat) press();
          }}
          onKeyUp={(e) => {
            if (!isClockKey(e)) return;
            e.preventDefault();
            release();
          }}
          onBlur={release}
          onContextMenu={(e) => e.preventDefault()}
        >
          {held ? t({ en: "CLK = 1 while you hold", ja: "押している間 CLK = 1", fr: "CLK = 1 tant que vous maintenez" }) : t({ en: "⏱ Hold to raise the clock", ja: "⏱ 押し続けてクロックを1に", fr: "⏱ Maintenir pour monter l’horloge" })}
        </button>
        <button
          type="button"
          className="btn"
          disabled={held !== null}
          onClick={() => {
            setCounts(ZERO);
          }}
        >
          {t({ en: "↻ Reset", ja: "↻ リセット", fr: "↻ Réinitialiser" })}
        </button>
      </div>
      <p className="mem-status" aria-live="polite">
        {t(status)}
      </p>
    </>
  );
}
