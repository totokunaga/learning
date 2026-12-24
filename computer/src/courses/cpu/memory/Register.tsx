import { useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { BitSwitch, Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { fromBits } from "../adder/logic";
import { Wire, type Point } from "../gates/svg";
import { registerEdge } from "./flipflop";
import { Pulse } from "./parts";

const BITS = 8;
const START = [false, false, true, false, true, false, true, false];
const COL = 62;
const X0 = 96;
const cx = (i: number) => X0 + COL * i + COL / 2;
const COLUMNS = Array.from({ length: BITS }, (_, i) => cx(i));
const LAST = COLUMNS[BITS - 1]!;

const TOGGLE_TOP = 20;
const TOGGLE_BOTTOM = 56;
const LOOP_TOP = 72;
const MUX_TOP = 84;
const MUX_BOTTOM = 110;
const WRITE_Y = (MUX_TOP + MUX_BOTTOM) / 2;
const FF_TOP = 124;
const FF_BOTTOM = 172;
const Q_Y = (FF_TOP + FF_BOTTOM) / 2;
const CLK_Y = 194;
const IN_DX = 9;
const LOOP_DX = 28;
const TRAVEL = 0.5;

const HOP = 5;
/** The WRITE line hops over each keep loop, since the two wires cross without connecting. */
const WRITE_LINE =
  `M62 ${WRITE_Y}` +
  COLUMNS.slice(0, -1)
    .map((x) => ` H${x + LOOP_DX - HOP} A${HOP} ${HOP} 0 0 1 ${x + LOOP_DX + HOP} ${WRITE_Y}`)
    .join("") +
  ` H${LAST - 16}`;
const CLK_LINE = `M40 ${CLK_Y} H${LAST}` + COLUMNS.map((x) => ` M${x} ${FF_BOTTOM} V${CLK_Y}`).join("");

const inWire = (x: number) => `M${x - IN_DX} ${TOGGLE_BOTTOM} V${MUX_TOP}`;
const keepWire = (x: number) => `M${x + 22} ${Q_Y} H${x + LOOP_DX} V${LOOP_TOP} H${x + IN_DX} V${MUX_TOP}`;
const muxOut = (x: number) => `M${x} ${MUX_BOTTOM} V${FF_TOP}`;

const loadRoute = (x: number): Point[] => [
  { x: x - IN_DX, y: TOGGLE_BOTTOM },
  { x: x - IN_DX, y: MUX_TOP },
  { x, y: MUX_BOTTOM },
  { x, y: Q_Y },
];
const keepRoute = (x: number): Point[] => [
  { x: x + 22, y: Q_Y },
  { x: x + LOOP_DX, y: Q_Y },
  { x: x + LOOP_DX, y: LOOP_TOP },
  { x: x + IN_DX, y: LOOP_TOP },
  { x: x + IN_DX, y: MUX_TOP },
  { x, y: MUX_BOTTOM },
  { x, y: Q_Y },
];

const bits = (b: readonly boolean[]) => b.map(Number).join("").replace(/(\d{4})(\d{4})/, "$1 $2");

function InputToggle({ x, place, on, onToggle }: { x: number; place: number; on: boolean; onToggle: () => void }) {
  const t = useT();
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    onToggle();
  };
  return (
    <g
      className="mem-reg-bit"
      role="switch"
      aria-checked={on}
      aria-label={t({ en: `Input bit worth ${place}`, ja: `${place}の位の入力ビット`, fr: `Bit d’entrée de poids ${place}` })}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={onKey}
    >
      <rect className="mem-reg-focus" x={x - 24} y={TOGGLE_TOP - 4} width={48} height={TOGGLE_BOTTOM - TOGGLE_TOP + 8} rx={11} fill="none" strokeWidth={2.5} stroke="var(--accent-2)" />
      <rect
        x={x - 20}
        y={TOGGLE_TOP}
        width={40}
        height={TOGGLE_BOTTOM - TOGGLE_TOP}
        rx={8}
        strokeWidth={2}
        style={{
          fill: on ? "color-mix(in srgb, var(--accent) 25%, var(--panel))" : "var(--off)",
          stroke: on ? "var(--accent)" : "var(--line)",
          transition: "fill .2s, stroke .2s",
        }}
      />
      <text x={x} y={TOGGLE_BOTTOM - 11} textAnchor="middle" fontSize={20} fontWeight={800} style={{ fill: on ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}>
        {on ? 1 : 0}
      </text>
      <text x={x} y={TOGGLE_TOP - 6} textAnchor="middle" fontSize={12} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
        {place}
      </text>
    </g>
  );
}

function Selector({ x, write, on }: { x: number; write: boolean; on: boolean }) {
  return (
    <g>
      <path
        d={`M${x - 20} ${MUX_TOP} H${x + 20} L${x + 12} ${MUX_BOTTOM} H${x - 12} Z`}
        strokeWidth={2.5}
        strokeLinejoin="round"
        style={{ fill: "var(--panel-2)", stroke: "var(--accent-2)" }}
      />
      <g style={{ color: on ? "var(--accent)" : "var(--muted)", transition: "color .3s" }}>
        <circle cx={x - IN_DX} cy={MUX_TOP + 4} r={2.5} fill="currentColor" />
        <circle cx={x + IN_DX} cy={MUX_TOP + 4} r={2.5} fill="currentColor" />
        <circle cx={x} cy={MUX_BOTTOM - 4} r={3} fill="currentColor" />
        <motion.line
          y1={MUX_TOP + 4}
          x2={x}
          y2={MUX_BOTTOM - 4}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          initial={false}
          animate={{ x1: write ? x - IN_DX : x + IN_DX }}
          transition={{ type: "spring", stiffness: 400, damping: 26 }}
        />
      </g>
    </g>
  );
}

/** WRITE at the last tick, or null once an input or WRITE has changed since then. */
type LastTick = boolean | null;

function status(write: boolean, data: readonly boolean[], stored: readonly boolean[], last: LastTick): Bi {
  const input = fromBits(data);
  const held = fromBits(stored);
  if (last === true)
    return {
      en: `The clock ticked with WRITE = 1. All 8 flip-flops stored their input bit at the same instant, so the register now holds ${held}.`,
      ja: `WRITE = 1 でティックが来ました。8個のフリップフロップが同じ瞬間にそれぞれの入力ビットを記憶したので、レジスタはいま${held}を持っています。`,
      fr: `L’horloge a fait un tic avec WRITE = 1. Les 8 bascules ont stocké leur bit d’entrée au même instant : le registre contient maintenant ${held}.`,
    };
  if (last === false)
    return input === held
      ? {
          en: `The clock ticked with WRITE = 0. Each flip-flop took its own Q back, so the register still holds ${held}.`,
          ja: `WRITE = 0 でティックが来ました。どのフリップフロップも自分のQを取り込み直したので、レジスタは${held}のままです。`,
          fr: `L’horloge a fait un tic avec WRITE = 0. Chaque bascule a repris son propre Q : le registre contient toujours ${held}.`,
        }
      : {
          en: `The clock ticked with WRITE = 0. Each flip-flop took its own Q back, so the register still holds ${held}, even though the inputs say ${input}.`,
          ja: `WRITE = 0 でティックが来ました。どのフリップフロップも自分のQを取り込み直したので、入力が${input}でも、レジスタは${held}のままです。`,
          fr: `L’horloge a fait un tic avec WRITE = 0. Chaque bascule a repris son propre Q : le registre contient toujours ${held}, même si les entrées indiquent ${input}.`,
        };
  if (write)
    return {
      en: `WRITE = 1, so every selector passes its input bit. At the next tick, the register will store ${input}.`,
      ja: `WRITE = 1 なので、どのセレクタも入力ビットを通します。次のティックで、レジスタは${input}を記憶します。`,
      fr: `WRITE = 1, donc chaque sélecteur transmet son bit d’entrée. Au prochain tic, le registre stockera ${input}.`,
    };
  return {
    en: `WRITE = 0, so every selector passes the flip-flop's own Q back. At the next tick, the register will keep ${held}.`,
    ja: `WRITE = 0 なので、どのセレクタもフリップフロップ自身のQを戻します。次のティックでも、レジスタは${held}のままです。`,
    fr: `WRITE = 0, donc chaque sélecteur renvoie le Q de sa propre bascule. Au prochain tic, le registre gardera ${held}.`,
  };
}

export function Register() {
  const t = useT();
  const [data, setData] = useState(START);
  const [stored, setStored] = useState(START);
  const [write, setWrite] = useState(true);
  const [ticks, setTicks] = useState(0);
  const [last, setLast] = useState<LastTick>(null);

  const tick = () => {
    setStored(registerEdge(stored, data, write));
    setTicks(ticks + 1);
    setLast(write);
  };
  const flip = (i: number) => {
    setData(data.map((d, j) => (j === i ? !d : d)));
    setLast(null);
  };
  const ffInput = (i: number) => (write ? data[i]! : stored[i]!);

  return (
    <Stage
      title={{ en: "A register: 8 flip-flops on one clock", ja: "レジスタ：1本のクロックを共有する8個のフリップフロップ", fr: "Un registre : 8 bascules sur une même horloge" }}
      hint={{
        en: "Flip some input bits and tick the clock. Then switch WRITE to 0, flip the inputs again, and tick once more. The register keeps its value.",
        ja: "入力のビットをいくつか切り替えて、クロックを1ティック進めましょう。次にWRITEを0にしてから入力を変え、もう一度ティックを進めると、レジスタは値を保ちます。",
        fr: "Basculez quelques bits d’entrée et faites avancer l’horloge d’un tic. Mettez ensuite WRITE à 0, changez de nouveau les entrées, puis faites encore un tic. Le registre garde sa valeur.",
      }}
    >
      <svg viewBox="0 0 600 206" width={600} role="group" aria-label={t({ en: `Register holding ${fromBits(stored)}`, ja: `${fromBits(stored)}を持っているレジスタ`, fr: `Registre contenant ${fromBits(stored)}` })}>
        <text x={4} y={42} fontSize={14} fontWeight={700} style={{ fill: "var(--muted)" }}>
          {t({ en: "inputs", ja: "入力", fr: "entrées" })}
        </text>
        <text x={4} y={86} fontSize={14} fontWeight={700} style={{ fill: "var(--muted)" }}>
          {t({ en: "selectors", ja: "セレクタ", fr: "sélecteurs" })}
        </text>
        <text x={4} y={WRITE_Y + 4} fontSize={14} fontWeight={800} style={{ fill: write ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}>
          WRITE
        </text>
        {t({ en: ["flip-flops"], ja: ["フリップ", "フロップ"], fr: ["bascules"] }).map((line, k, all) => (
          <text key={k} x={4} y={Q_Y + 5 + (k - (all.length - 1) / 2) * 16} fontSize={14} fontWeight={700} style={{ fill: "var(--muted)" }}>
            {line}
          </text>
        ))}
        <text x={4} y={CLK_Y + 4} fontSize={14} fontWeight={800} style={{ fill: "var(--accent-2)", fontFamily: "var(--mono)" }}>
          CLK
        </text>

        <Wire d={CLK_LINE} on={false} width={4} />
        <Wire d={WRITE_LINE} on={write} width={4} />
        {COLUMNS.map((x, i) => (
          <g key={i}>
            <Wire d={inWire(x)} on={data[i]!} width={4} />
            <Wire d={keepWire(x)} on={stored[i]!} width={4} />
            <Wire d={muxOut(x)} on={ffInput(i)} width={4} />
          </g>
        ))}
        {ticks > 0 && (
          <g style={{ color: "var(--accent)" }}>
            <motion.path
              key={ticks}
              d={CLK_LINE}
              fill="none"
              stroke="currentColor"
              strokeWidth={7}
              strokeLinecap="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.6, delay: TRAVEL - 0.1, times: [0, 0.25, 1] }}
              style={{ filter: "drop-shadow(0 0 6px currentColor)" }}
            />
          </g>
        )}
        {COLUMNS.map((x, i) => (
          <g key={i}>
            <InputToggle x={x} place={2 ** (BITS - 1 - i)} on={data[i]!} onToggle={() => flip(i)} />
            <Selector x={x} write={write} on={ffInput(i)} />
            <rect
              x={x - 22}
              y={FF_TOP}
              width={44}
              height={FF_BOTTOM - FF_TOP}
              rx={8}
              strokeWidth={2.5}
              style={{ fill: "var(--panel-2)", stroke: stored[i] ? "var(--accent)" : "var(--line)", transition: "stroke .3s" }}
            />
            <path d={`M${x - 6} ${FF_BOTTOM} L${x} ${FF_BOTTOM - 7} L${x + 6} ${FF_BOTTOM}`} fill="none" strokeWidth={2} style={{ stroke: "var(--accent-2)" }} />
            <motion.text
              key={`${ticks}-${i}`}
              x={x}
              y={Q_Y + 6}
              textAnchor="middle"
              fontSize={22}
              fontWeight={800}
              initial={ticks ? { opacity: 0, y: -10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: TRAVEL }}
              style={{ fill: stored[i] ? "var(--accent)" : "var(--muted)", fontFamily: "var(--mono)" }}
            >
              {stored[i] ? 1 : 0}
            </motion.text>
          </g>
        ))}
        {last !== null &&
          COLUMNS.map((x, i) => (
            <Pulse
              key={`${ticks}-${i}`}
              route={last ? loadRoute(x) : keepRoute(x)}
              seconds={TRAVEL}
              on={stored[i]!}
            />
          ))}
      </svg>
      <div className="mem-reg-readout">
        <span>{t({ en: "Inputs", ja: "入力", fr: "Entrées" })}</span>
        <code>{bits(data)}</code>
        <span>= {fromBits(data)}</span>
        <span>{t({ en: "Register", ja: "レジスタ", fr: "Registre" })}</span>
        <code className="mem-reg-stored">{bits(stored)}</code>
        <span className="mem-reg-stored">= {fromBits(stored)}</span>
      </div>
      <div className="controls">
        <BitSwitch
          label="WRITE"
          value={write}
          onToggle={() => {
            setWrite(!write);
            setLast(null);
          }}
        />
        <motion.button type="button" className="btn primary" onClick={tick} whileTap={{ scale: 0.94 }}>
          {t({ en: "⏱ Tick the clock", ja: "⏱ クロックを1ティック", fr: "⏱ Un tic d’horloge" })}
        </motion.button>
      </div>
      <p className="mem-status" aria-live="polite">
        {t(status(write, data, stored, last))}
      </p>
    </Stage>
  );
}
