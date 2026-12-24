import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BitSwitch, Stage } from "../../../components/ui";
import { pick, useT, type Bi } from "../../../i18n";
import { GATES, type GateKind } from "./logic";
import { Dot, type Point } from "./svg";

type Inputs = { a: boolean; b: boolean };
type InputName = keyof Inputs;
type Segment = { d: string; live: (i: Inputs) => boolean };
type SwitchSpec = { input: InputName; pivot: Point; contact: Point; live: (i: Inputs) => boolean };

type Circuit = {
  /** How the switches are wired. The tab reads "<wiring> → <gate>". */
  wiring: Bi;
  gate: GateKind;
  explain: Bi;
  segments: readonly Segment[];
  switches: readonly SwitchSpec[];
  junctions: readonly Point[];
  resistor?: Segment;
};

const always = () => true;
const LAMP: Point = { x: 510, y: 125 };
const LAMP_R = 22;
const TO_LAMP = `V${LAMP.y - LAMP_R}`;
const FROM_LAMP = `M${LAMP.x} ${LAMP.y + LAMP_R}`;

const CIRCUITS: readonly Circuit[] = [
  {
    wiring: { en: "Series", ja: "直列", fr: "En série" },
    gate: "AND",
    explain: {
      en: "The two switches are in a row. The current has only one path, through A and then through B, so the lamp lights only when A and B are both on.",
      ja: "2つのスイッチが一列に並んでいます。電流の通り道はAを通ってからBを通る1本だけです。そのため、AとBが両方ONのときだけランプがつきます。",
      fr: "Les deux interrupteurs sont l’un après l’autre. Le courant n’a qu’un chemin, par A puis par B : la lampe ne s’allume que si A et B sont tous les deux allumés.",
    },
    segments: [
      { d: "M50 100 V40 H170", live: (i) => i.a && i.b },
      { d: "M230 40 H330", live: (i) => i.a && i.b },
      { d: `M390 40 H510 ${TO_LAMP}`, live: (i) => i.a && i.b },
      { d: `${FROM_LAMP} V210 H50 V150`, live: (i) => i.a && i.b },
    ],
    switches: [
      { input: "a", pivot: { x: 170, y: 40 }, contact: { x: 230, y: 40 }, live: (i) => i.a && i.b },
      { input: "b", pivot: { x: 330, y: 40 }, contact: { x: 390, y: 40 }, live: (i) => i.a && i.b },
    ],
    junctions: [],
  },
  {
    wiring: { en: "Parallel", ja: "並列", fr: "En parallèle" },
    gate: "OR",
    explain: {
      en: "The two switches are side by side. The current can take either path, so the lamp lights when A is on, B is on, or both are on.",
      ja: "2つのスイッチが横に並んでいます。電流はどちらの道を通ってもかまいません。そのため、AがONでも、BがONでも、両方ONでもランプがつきます。",
      fr: "Les deux interrupteurs sont côte à côte. Le courant peut prendre l’un ou l’autre chemin : la lampe s’allume si A est allumé, si B est allumé, ou si les deux le sont.",
    },
    segments: [
      { d: "M50 100 V40 H150", live: (i) => i.a || i.b },
      { d: "M150 40 H220", live: (i) => i.a },
      { d: "M280 40 H420", live: (i) => i.a },
      { d: "M150 40 V120 H220", live: (i) => i.b },
      { d: "M280 120 H420 V40", live: (i) => i.b },
      { d: `M420 40 H510 ${TO_LAMP}`, live: (i) => i.a || i.b },
      { d: `${FROM_LAMP} V210 H50 V150`, live: (i) => i.a || i.b },
    ],
    switches: [
      { input: "a", pivot: { x: 220, y: 40 }, contact: { x: 280, y: 40 }, live: (i) => i.a },
      { input: "b", pivot: { x: 220, y: 120 }, contact: { x: 280, y: 120 }, live: (i) => i.b },
    ],
    junctions: [
      { x: 150, y: 40 },
      { x: 420, y: 40 },
    ],
  },
  {
    wiring: { en: "Shortcut", ja: "近道", fr: "En dérivation" },
    gate: "NOT",
    explain: {
      en: "Here the switch is a shortcut around the lamp. Turn A on and the current flows through the switch instead of the lamp. So when A is on, the lamp is off, and when A is off, the lamp is on. That is NOT. The resistor, a part that limits current, keeps the current small, so the power line never connects straight to ground.",
      ja: "ここでは、スイッチがランプをよけて通る近道になっています。AをONにすると、電流はランプではなくスイッチのほうを流れます。つまり、AがONならランプは消え、AがOFFならランプはつきます。これがNOTです。抵抗（電流を小さくおさえる部品）があるので、電源線がグラウンドに直接つながることはありません。",
      fr: "Ici, l’interrupteur est un raccourci autour de la lampe. Allumez A, et le courant passe par l’interrupteur au lieu de la lampe. Donc, quand A est allumé, la lampe est éteinte, et quand A est éteint, la lampe est allumée. C’est NOT. La résistance, un composant qui limite le courant, garde ce courant faible : la ligne d’alimentation n’est jamais reliée directement à la masse.",
    },
    segments: [
      { d: "M50 100 V40 H120", live: always },
      { d: "M200 40 H300", live: always },
      { d: `M300 40 H510 ${TO_LAMP}`, live: (i) => !i.a },
      { d: `${FROM_LAMP} V210 H300`, live: (i) => !i.a },
      { d: "M300 40 V95", live: (i) => i.a },
      { d: "M300 155 V210", live: (i) => i.a },
      { d: "M300 210 H50 V150", live: always },
    ],
    resistor: { d: "M120 40 l10 -10 l15 20 l15 -20 l15 20 l15 -20 l10 10", live: always },
    switches: [{ input: "a", pivot: { x: 300, y: 95 }, contact: { x: 300, y: 155 }, live: (i) => i.a }],
    junctions: [
      { x: 300, y: 40 },
      { x: 300, y: 210 },
    ],
  },
];

const OPEN_ANGLE = (-35 * Math.PI) / 180;

function bladeEnd({ pivot, contact }: SwitchSpec, closed: boolean): Point {
  const vx = contact.x - pivot.x;
  const vy = contact.y - pivot.y;
  if (closed) return contact;
  const c = Math.cos(OPEN_ANGLE);
  const s = Math.sin(OPEN_ANGLE);
  return { x: pivot.x + vx * c - vy * s, y: pivot.y + vx * s + vy * c };
}

function CurrentWire({ d, live }: { d: string; live: boolean }) {
  const reduce = useReducedMotion();
  const common = { d, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g>
      <path {...common} strokeWidth={5} style={{ stroke: live ? "var(--accent)" : "var(--off)", transition: "stroke .3s" }} />
      {live && (
        <motion.path
          {...common}
          strokeWidth={4}
          strokeDasharray="1 15"
          style={{ stroke: "var(--text)", filter: "drop-shadow(0 0 3px var(--accent))" }}
          initial={{ strokeDashoffset: 0 }}
          animate={reduce ? undefined : { strokeDashoffset: -16 }}
          transition={{ duration: 0.45, ease: "linear", repeat: Infinity }}
        />
      )}
    </g>
  );
}

function Switch({ spec, closed, live }: { spec: SwitchSpec; closed: boolean; live: boolean }) {
  const end = bladeEnd(spec, closed);
  const vertical = spec.pivot.x === spec.contact.x;
  const label: Point = vertical
    ? { x: spec.pivot.x - 30, y: (spec.pivot.y + spec.contact.y) / 2 + 5 }
    : { x: (spec.pivot.x + spec.contact.x) / 2, y: spec.pivot.y + 30 };
  const color = live ? "var(--accent)" : closed ? "var(--text)" : "var(--muted)";
  return (
    <g>
      <g style={{ stroke: color, transition: "stroke .3s" }}>
        <motion.line
          x1={spec.pivot.x}
          y1={spec.pivot.y}
          initial={false}
          animate={{ x2: end.x, y2: end.y }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>
      <circle cx={spec.pivot.x} cy={spec.pivot.y} r={6} style={{ fill: "var(--panel)", stroke: color, strokeWidth: 3 }} />
      <circle cx={spec.contact.x} cy={spec.contact.y} r={6} style={{ fill: "var(--panel)", stroke: color, strokeWidth: 3 }} />
      <text
        x={label.x}
        y={label.y}
        textAnchor="middle"
        fontSize={15}
        fontWeight={800}
        style={{ fill: closed ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)", transition: "fill .3s" }}
      >
        {spec.input.toUpperCase()}
      </text>
    </g>
  );
}

function Battery() {
  return (
    <g>
      <rect x={42} y={94} width={16} height={7} rx={2} style={{ fill: "var(--warn)" }} />
      <rect x={28} y={100} width={44} height={52} rx={7} strokeWidth={3} style={{ fill: "var(--panel-2)", stroke: "var(--warn)" }} />
      <text x={50} y={122} textAnchor="middle" fontSize={16} fontWeight={800} style={{ fill: "var(--warn)" }}>
        +
      </text>
      <text x={50} y={144} textAnchor="middle" fontSize={16} fontWeight={800} style={{ fill: "var(--warn)" }}>
        −
      </text>
    </g>
  );
}

function Lamp({ on }: { on: boolean }) {
  const t = useT();
  const rays = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <g>
      <AnimatePresence>
        {on &&
          rays.map((t) => (
            <motion.line
              key={t}
              x1={LAMP.x + Math.cos(t) * (LAMP_R + 6)}
              y1={LAMP.y + Math.sin(t) * (LAMP_R + 6)}
              x2={LAMP.x + Math.cos(t) * (LAMP_R + 15)}
              y2={LAMP.y + Math.sin(t) * (LAMP_R + 15)}
              strokeWidth={3}
              strokeLinecap="round"
              style={{ stroke: "var(--warn)" }}
              initial={{ opacity: 0, pathLength: 0 }}
              animate={{ opacity: 1, pathLength: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          ))}
      </AnimatePresence>
      <circle
        cx={LAMP.x}
        cy={LAMP.y}
        r={LAMP_R}
        strokeWidth={3}
        style={{
          fill: on ? "color-mix(in srgb, var(--warn) 65%, var(--panel))" : "var(--panel-2)",
          stroke: on ? "var(--warn)" : "var(--line)",
          filter: on ? "drop-shadow(0 0 14px var(--warn))" : "none",
          transition: "fill .3s, stroke .3s, filter .3s",
        }}
      />
      <path
        d={`M${LAMP.x - 10} ${LAMP.y + 4} l5 -10 l5 10 l5 -10 l5 10`}
        fill="none"
        strokeWidth={2.5}
        strokeLinejoin="round"
        style={{ stroke: on ? "var(--bg)" : "var(--muted)" }}
      />
      <text x={LAMP.x + LAMP_R + 20} y={LAMP.y + 5} fontSize={13} fontWeight={700} style={{ fill: on ? "var(--warn)" : "var(--muted)" }}>
        {t({ en: "lamp", ja: "ランプ", fr: "lampe" })}
      </text>
    </g>
  );
}

export function SwitchCircuits() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [inputs, setInputs] = useState<Inputs>({ a: true, b: false });
  const circuit = CIRCUITS[index]!;
  const gate = GATES[circuit.gate];
  const lit = gate.fn(inputs.a, inputs.b);
  const used: InputName[] = gate.arity === 1 ? ["a"] : ["a", "b"];
  const expr =
    gate.arity === 1
      ? `NOT ${inputs.a ? 1 : 0}`
      : `${inputs.a ? 1 : 0} ${circuit.gate} ${inputs.b ? 1 : 0}`;

  return (
    <Stage
      title={{ en: "Transistors as switches", ja: "スイッチとしてのトランジスタ", fr: "Les transistors comme interrupteurs" }}
      hint={{ en: "Flip A and B. Watch where the current can flow.", ja: "AとBを切り替えて、電流がどこを流れられるか見てみましょう。", fr: "Basculez A et B. Regardez par où le courant peut passer." }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }} role="tablist">
        {CIRCUITS.map((c, i) => (
          <button
            key={c.gate}
            role="tab"
            aria-selected={i === index}
            className={i === index ? "btn primary" : "btn"}
            onClick={() => setIndex(i)}
          >
            {t(c.wiring)} → {c.gate}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 600 240" width={600} role="img" aria-label={t({
          en: `${circuit.wiring.en} switches make the ${circuit.gate} gate. Lamp is ${lit ? "on" : "off"}.`,
          ja: `${circuit.wiring.ja}のスイッチで${circuit.gate}ゲートができます。ランプは${lit ? "点灯" : "消灯"}しています。`,
          fr: `Des interrupteurs ${pick(circuit.wiring, "fr").toLowerCase()} forment la porte ${circuit.gate}. La lampe est ${lit ? "allumée" : "éteinte"}.`,
        })}>
        {circuit.segments.map((s) => (
          <CurrentWire key={s.d} d={s.d} live={s.live(inputs)} />
        ))}
        {circuit.resistor && (
          <g>
            <CurrentWire d={circuit.resistor.d} live={circuit.resistor.live(inputs)} />
            <text x={160} y={72} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)" }}>
              {t({ en: "resistor", ja: "抵抗", fr: "résistance" })}
            </text>
          </g>
        )}
        {circuit.junctions.map((p) => (
          <Dot key={`${p.x},${p.y}`} at={p} on />
        ))}
        {circuit.switches.map((s) => (
          <Switch key={s.input} spec={s} closed={inputs[s.input]} live={s.live(inputs)} />
        ))}
        <Battery />
        <Lamp on={lit} />
      </svg>
      <div className="controls" style={{ gap: 16 }}>
        {used.map((name) => (
          <BitSwitch
            key={name}
            label={name.toUpperCase()}
            value={inputs[name]}
            onToggle={() => setInputs((cur) => ({ ...cur, [name]: !cur[name] }))}
          />
        ))}
        <div style={{ fontFamily: "var(--mono)", fontSize: "1.05rem" }}>
          {expr} = <strong style={{ color: lit ? "var(--warn)" : "var(--muted)" }}>{lit ? t({ en: "1 (lamp on)", ja: "1（ランプ点灯）", fr: "1 (lampe allumée)" }) : t({ en: "0 (lamp off)", ja: "0（ランプ消灯）", fr: "0 (lampe éteinte)" })}</strong>
        </div>
      </div>
      <p style={{ margin: "12px 0 0" }}>{t(circuit.explain)}</p>
    </Stage>
  );
}
