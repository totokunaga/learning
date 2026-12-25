import { useState } from "react";
import { motion } from "motion/react";
import { Stage, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { HALF, readBit, waitTick, writePair, type Bit, type Pair } from "./refresh";

const TICK_MS = 160;
const MAX_TICKS = 80;
const PW = 300;
const PH = 210;

const on = (b: Bit) => (b ? "var(--accent)" : "var(--off)");

function DramCell({ charge }: { charge: number }) {
  const t = useT();
  const cap = { x: 170, y: 70, w: 48, h: 120 };
  const inner = { x: cap.x + 5, y: cap.y + 5, w: cap.w - 10, h: cap.h - 10 };
  const wrongColor = readBit(charge) ? "var(--accent)" : "var(--bad)";
  return (
    <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} role="img" aria-label={t({ en: `DRAM cell, ${Math.round(charge * 100)}% charge`, ja: `DRAMのセル、電荷${Math.round(charge * 100)}%`, fr: `Cellule DRAM, charge à ${Math.round(charge * 100)} %` })}>
      <path d="M20 30 H280" stroke="var(--accent-2)" strokeOpacity={0.5} strokeWidth={4} />
      <path d="M50 14 V196" stroke="var(--electron)" strokeOpacity={0.6} strokeWidth={4} />
      <path d="M50 92 H100 M140 92 H194 V70" stroke="var(--muted)" strokeWidth={3} fill="none" />
      <path d="M120 30 V78" stroke="var(--accent-2)" strokeOpacity={0.5} strokeWidth={3} />
      <rect x={100} y={80} width={40} height={24} rx={5} fill="var(--panel-2)" stroke="var(--muted)" strokeWidth={2} />
      <rect x={cap.x} y={cap.y} width={cap.w} height={cap.h} rx={10} fill="var(--bg)" stroke="var(--muted)" strokeWidth={2} />
      <rect
        x={inner.x}
        y={inner.y}
        width={inner.w}
        height={inner.h}
        rx={6}
        style={{
          fill: wrongColor,
          transformBox: "fill-box",
          transformOrigin: "bottom",
          transform: `scaleY(${charge})`,
          transition: `transform ${TICK_MS}ms linear, fill .3s`,
        }}
      />
      <path d={`M${cap.x - 6} ${inner.y + inner.h * (1 - HALF)} H${cap.x + cap.w + 6}`} stroke="var(--warn)" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={cap.x + cap.w + 10} y={inner.y + inner.h * (1 - HALF) + 4} fontSize={11} fill="var(--warn)">
        ½
      </text>
      <g fontSize={11} fontWeight={700} fill="var(--muted)">
        <text x={24} y={24}>
          {t({ en: "word line", ja: "ワード線", fr: "ligne de mot" })}
        </text>
        <text x={58} y={192}>
          {t({ en: "bit line", ja: "ビット線", fr: "ligne de bit" })}
        </text>
        <text x={120} y={124} textAnchor="middle">
          {t({ en: "transistor", ja: "トランジスタ", fr: "transistor" })}
        </text>
        <text x={cap.x + cap.w / 2} y={205} textAnchor="middle">
          {t({ en: "capacitor", ja: "コンデンサ", fr: "condensateur" })}
        </text>
      </g>
    </svg>
  );
}

/** A NOT gate: a triangle with a bubble, pointing right (dir 1) or left (dir -1). */
function Inverter({ x, y, dir }: { x: number; y: number; dir: 1 | -1 }) {
  const w = 36;
  const tip = x + dir * w;
  return (
    <g fill="var(--panel-2)" stroke="var(--muted)" strokeWidth={2}>
      <path d={`M${x} ${y - 16} L${tip} ${y} L${x} ${y + 16} Z`} />
      <circle cx={tip + dir * 5} cy={y} r={5} />
    </g>
  );
}

const LOOP = "M90 70 H122 M168 70 H210 V150 H178 M132 150 H90 V70";

function SramCell({ q, qBar }: { q: Bit; qBar: Bit }) {
  const t = useT();
  return (
    <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} role="img" aria-label={t({ en: `SRAM cell, Q = ${q}`, ja: `SRAMのセル、Q = ${q}`, fr: `Cellule SRAM, Q = ${q}` })}>
      <path d="M20 30 H280" stroke="var(--accent-2)" strokeOpacity={0.5} strokeWidth={4} />
      <path d="M20 14 V196 M280 14 V196" stroke="var(--electron)" strokeOpacity={0.6} strokeWidth={4} />
      <path d="M45 30 V100 M255 30 V100" stroke="var(--accent-2)" strokeOpacity={0.5} strokeWidth={3} />
      <path d="M20 110 H34 M56 110 H90 M210 110 H244 M266 110 H280" stroke="var(--muted)" strokeWidth={3} />
      <rect x={34} y={100} width={22} height={20} rx={4} fill="var(--panel-2)" stroke="var(--muted)" strokeWidth={2} />
      <rect x={244} y={100} width={22} height={20} rx={4} fill="var(--panel-2)" stroke="var(--muted)" strokeWidth={2} />

      <path d="M90 70 H122 M90 70 V150 H132" fill="none" strokeWidth={4} style={{ stroke: on(qBar), transition: "stroke .3s" }} />
      <path d="M168 70 H210 V150 H178" fill="none" strokeWidth={4} style={{ stroke: on(q), transition: "stroke .3s" }} />
      <g stroke="var(--text)">
        <motion.path
          d={LOOP}
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="1 12"
          strokeOpacity={0.7}
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: -13 }}
          transition={{ duration: 0.5, ease: "linear", repeat: Infinity }}
        />
      </g>
      <Inverter x={122} y={70} dir={1} />
      <Inverter x={178} y={150} dir={-1} />

      <g fontSize={13} fontWeight={800} fontFamily="var(--mono)">
        <text x={216} y={66} style={{ fill: q ? "var(--accent)" : "var(--muted)" }}>
          Q={q}
        </text>
        <text x={84} y={66} textAnchor="end" style={{ fill: qBar ? "var(--accent)" : "var(--muted)" }}>
          Q̄={qBar}
        </text>
      </g>
      <g fontSize={11} fontWeight={700} fill="var(--muted)">
        <text x={24} y={24}>
          {t({ en: "word line", ja: "ワード線", fr: "ligne de mot" })}
        </text>
        <text x={150} y={110} textAnchor="middle">
          {t({ en: "2 NOT gates", ja: "NOTゲート2個", fr: "2 portes NOT" })}
        </text>
        <text x={150} y={190} textAnchor="middle">
          {t({ en: "6 transistors in all", ja: "トランジスタは全部で6個", fr: "6 transistors en tout" })}
        </text>
      </g>
    </svg>
  );
}

type Row = { label: Bi; dram: Bi; sram: Bi };

const COMPARE: readonly Row[] = [
  {
    label: { en: "Parts per bit", ja: "1ビットの部品", fr: "Pièces par bit" },
    dram: { en: "1 transistor and 1 capacitor", ja: "トランジスタ1個とコンデンサ1個", fr: "1 transistor et 1 condensateur" },
    sram: { en: "6 transistors", ja: "トランジスタ6個", fr: "6 transistors" },
  },
  {
    label: { en: "Holds the bit as", ja: "ビットの持ち方", fr: "Stocke le bit dans" },
    dram: { en: "charge, which leaks", ja: "漏れていく電荷", fr: "une charge, qui fuit" },
    sram: { en: "a loop of two NOT gates", ja: "2個のNOTゲートのループ", fr: "une boucle de deux portes NOT" },
  },
  {
    label: { en: "Needs refresh", ja: "リフレッシュ", fr: "Doit être rafraîchie" },
    dram: { en: "yes", ja: "必要", fr: "oui" },
    sram: { en: "no", ja: "不要", fr: "non" },
  },
  {
    label: { en: "Size of one cell", ja: "セル1個の大きさ", fr: "Taille d’une cellule" },
    dram: { en: "small", ja: "小さい", fr: "petite" },
    sram: { en: "many times bigger", ja: "何倍も大きい", fr: "plusieurs fois plus grande" },
  },
  {
    label: { en: "Time to read", ja: "読み出しにかかる時間", fr: "Temps de lecture" },
    dram: { en: "tens of nanoseconds", ja: "数十ナノ秒", fr: "des dizaines de nanosecondes" },
    sram: { en: "about 1\u00a0ns in a CPU's L1 cache", ja: "CPUのL1キャッシュで約1\u00a0ns", fr: "environ 1 ns dans le cache L1 d’un processeur" },
  },
  {
    label: { en: "Used in", ja: "使われる場所", fr: "Utilisée dans" },
    dram: { en: "RAM sticks, phones, graphics cards", ja: "RAMスティック、スマートフォン、グラフィックスカード", fr: "barrettes de RAM, téléphones, cartes graphiques" },
    sram: { en: "caches inside the CPU", ja: "CPUの中のキャッシュ", fr: "caches à l’intérieur du processeur" },
  },
  {
    label: { en: "How much a PC has", ja: "PCに入っている量", fr: "Quantité dans un PC" },
    dram: { en: "gigabytes (GB)", ja: "ギガバイト（GB）単位", fr: "gigaoctets (GB)" },
    sram: { en: "megabytes (MB)", ja: "メガバイト（MB）単位", fr: "mégaoctets (MB)" },
  },
];

const COMMA: Bi = { en: ", ", ja: "、", fr: ", " };

function verdict(pair: Pair, kind: "dram" | "sram"): Bi {
  const bit = kind === "dram" ? readBit(pair.dram) : pair.sram.q;
  if (bit === pair.written) return { en: `reads ${bit} ✓`, ja: `読むと ${bit} ✓`, fr: `se lit ${bit} ✓` };
  return { en: `reads ${bit}, not ${pair.written} ✕`, ja: `${pair.written}を書いたのに、読むと ${bit} ✕`, fr: `se lit ${bit}, et non ${pair.written} ✕` };
}

export function DramVsSram() {
  const t = useT();
  const [pair, setPair] = useState<Pair>(() => writePair(1));
  const [waiting, setWaiting] = useState(false);
  const done = pair.ticks >= MAX_TICKS;

  useTicker(waiting && !done, TICK_MS, () => setPair(waitTick));

  const write = (bit: Bit) => {
    setPair(writePair(bit));
    setWaiting(false);
  };

  return (
    <Stage
      title={{ en: "Compare DRAM and SRAM", ja: "DRAMとSRAMを比べよう", fr: "Comparer la DRAM et la SRAM" }}
      hint={{
        en: "Write a 1 into both cells, then let time pass with no refresh. Which one loses its bit?",
        ja: "両方のセルに1を書き込み、リフレッシュなしで時間を進めましょう。ビットを失うのはどちらでしょう？",
        fr: "Écrivez un 1 dans les deux cellules, puis laissez passer le temps sans rafraîchissement. Laquelle perd son bit ?",
      }}
    >
      <div className="refresh-pair">
        <figure className="refresh-panel">
          <figcaption>
            <strong>DRAM</strong> <T en="(dynamic RAM)" ja="（ダイナミックRAM）" fr="(RAM dynamique)" />
          </figcaption>
          <DramCell charge={pair.dram} />
          <p className={readBit(pair.dram) === pair.written ? "refresh-verdict" : "refresh-verdict refresh-bad"}>
            <T en="charge" ja="電荷" fr="charge" /> <span className="mono">{Math.round(pair.dram * 100)}%</span>
            {t(COMMA)}
            {t(verdict(pair, "dram"))}
          </p>
        </figure>
        <figure className="refresh-panel">
          <figcaption>
            <strong>SRAM</strong> <T en="(static RAM)" ja="（スタティックRAM）" fr="(RAM statique)" />
          </figcaption>
          <SramCell q={pair.sram.q} qBar={pair.sram.qBar} />
          <p className="refresh-verdict">
            <span className="mono">Q = {pair.sram.q}</span>
            {t(COMMA)}
            {t(verdict(pair, "sram"))}
          </p>
        </figure>
      </div>

      <div className="controls">
        <button type="button" className={pair.written === 1 ? "btn primary" : "btn"} onClick={() => write(1)}>
          <T en="Write 1" ja="1を書く" fr="Écrire 1" />
        </button>
        <button type="button" className={pair.written === 0 ? "btn primary" : "btn"} onClick={() => write(0)}>
          <T en="Write 0" ja="0を書く" fr="Écrire 0" />
        </button>
        <button type="button" className="btn" onClick={() => setWaiting((w) => !w)} disabled={done} aria-pressed={waiting}>
          {waiting && !done ? <T en="Pause" ja="一時停止" fr="Pause" /> : <T en="Let time pass" ja="時間を進める" fr="Laisser passer le temps" />}
        </button>
        <span className="refresh-time">
          <T en="Time passed" ja="経過時間" fr="Temps écoulé" /> <strong className="mono">{pair.ticks}</strong>
        </span>
      </div>

      <div className="refresh-table-wrap">
        <table className="refresh-table">
          <thead>
            <tr>
              <th />
              <th>DRAM</th>
              <th>SRAM</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((row) => (
              <tr key={row.label.en}>
                <th scope="row">{t(row.label)}</th>
                <td>{t(row.dram)}</td>
                <td>{t(row.sram)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Stage>
  );
}
