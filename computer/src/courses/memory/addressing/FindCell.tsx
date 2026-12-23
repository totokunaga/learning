import { useState } from "react";
import { motion } from "motion/react";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import {
  BANKS,
  COLS,
  FIELDS,
  ROWS,
  addressBits,
  flipBit,
  joinAddress,
  readCell,
  storedBit,
  type CellRead,
  type Field,
} from "./logic";

const PHASES = ["pick", "bank", "row", "copy", "column", "done"] as const;
type Phase = (typeof PHASES)[number];

export const FIELD_NAME: Readonly<Record<Field, Bi>> = {
  bank: { en: "Bank", ja: "バンク" },
  row: { en: "Row", ja: "行" },
  col: { en: "Column", ja: "列" },
};
export const FIELD_COLOR: Readonly<Record<Field, string>> = {
  bank: "var(--warn)",
  row: "var(--accent)",
  col: "var(--accent-2)",
};

const CAPTION: Readonly<Record<Phase, (r: CellRead, bits: string) => Bi>> = {
  pick: (_, bits) => ({
    en: `In binary this address is ${bits}. The first bit picks the bank, the next 3 pick the row, and the last 3 pick the column. Press Read.`,
    ja: `このアドレスは2進数で ${bits} です。最初の1ビットがバンクを、次の3ビットが行を、最後の3ビットが列を選びます。「読み出す」を押しましょう。`,
  }),
  bank: ({ at }) => ({
    en: `The bank bit is ${at.bank}, so bank ${at.bank} does this read. The other bank can handle a different request at the same time.`,
    ja: `バンクのビットは ${at.bank} なので、バンク${at.bank}がこの読み出しを担当します。もう一方のバンクは、別の要求を同時に進められます。`,
  }),
  row: ({ at }) => ({
    en: `The row decoder uses the 3 row bits to pick one word line. Word line ${at.row} switches on the transistor of every cell in row ${at.row}.`,
    ja: `行デコーダが、行の3ビットを使って1本のワード線を選びます。ワード線${at.row}が、行${at.row}にあるすべてのセルのトランジスタをONにします。`,
  }),
  copy: ({ at }) => ({
    en: `All ${COLS} cells in row ${at.row} share their charge with their bit lines. The sense amplifiers read every bit and hold the whole row. Together they are the row buffer.`,
    ja: `行${at.row}の${COLS}個のセルすべてが、電荷をビット線に流します。センスアンプがすべてのビットを読み取り、行をまるごと保持します。このセンスアンプの並びが行バッファです。`,
  }),
  column: ({ at }) => ({
    en: `The 3 column bits pick column ${at.col} out of the row buffer.`,
    ja: `列の3ビットが、行バッファの中から列${at.col}を選びます。`,
  }),
  done: ({ bit }) => ({
    en: `The bit read out is ${bit}. Reading lowered the charge in the cells, so the row buffer writes the whole row back before the row closes.`,
    ja: `出てきたビットは ${bit} です。読み出しでセルの電荷は減ってしまったので、行を閉じる前に、行バッファが行全体を書き戻します。`,
  }),
};

const CELL_W = 22;
const CELL_H = 20;
const PITCH_X = 26;
const PITCH_Y = 24;
const LABEL_W = 100;
const DECODER_W = 24;
const GRID_W = COLS * PITCH_X - (PITCH_X - CELL_W);
const BANK_W = DECODER_W + 8 + GRID_W;
const cellX = (c: number) => LABEL_W + DECODER_W + 8 + c * PITCH_X;
const GRID_Y = 48;
const cellY = (r: number) => GRID_Y + r * PITCH_Y;
const GRID_BOTTOM = cellY(ROWS) - (PITCH_Y - CELL_H);
const BUFFER_Y = 254;
const OUT_Y = 322;
const WIDTH = LABEL_W + BANK_W + 10;
const HEIGHT = 344;

const charge = (bit: 0 | 1) =>
  bit ? "color-mix(in srgb, var(--electron) 45%, var(--panel))" : "color-mix(in srgb, var(--off) 70%, var(--panel))";

type BankProps = { bank: number; read: CellRead; address: number; step: number; onPick: (address: number) => void };

function BankSvg({ bank, read, address, step, onPick }: BankProps) {
  const t = useT();
  const reached = (p: Phase) => step >= PHASES.indexOf(p);
  const { at } = read;
  const chosen = bank === at.bank;
  const active = (p: Phase) => chosen && reached(p);
  const colCenter = cellX(at.col) + CELL_W / 2;
  const label = (y: number, text: Bi) => (
    <text x={LABEL_W - 10} y={y} textAnchor="end" fontSize={13} style={{ fill: "var(--muted)" }}>
      {t(text)}
    </text>
  );

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="addressing-bank-svg"
      role="img"
      aria-label={t({
        en: `Bank ${bank}: ${ROWS} rows of ${COLS} cells, a row decoder, and a row buffer.${chosen ? ` Reading row ${at.row}, column ${at.col}.` : ""}`,
        ja: `バンク${bank}：${COLS}個のセルが${ROWS}行、行デコーダ、行バッファ。${chosen ? `行${at.row}、列${at.col}を読み出し中。` : ""}`,
      })}
    >
      <motion.g animate={{ opacity: reached("bank") && !chosen ? 0.3 : 1 }} transition={{ duration: 0.4 }}>
        {label(GRID_Y + 14, { en: "row decoder", ja: "行デコーダ" })}
        {label(BUFFER_Y + 16, { en: "row buffer", ja: "行バッファ" })}
        {label(BUFFER_Y + 46, { en: "column select", ja: "列の選択" })}
        {label(OUT_Y + 5, { en: "bit out", ja: "出力ビット" })}
        <text
          x={LABEL_W + BANK_W / 2}
          y={18}
          textAnchor="middle"
          fontSize={15}
          fontWeight={800}
          style={{ fill: active("bank") ? FIELD_COLOR.bank : "var(--text)" }}
        >
          {t({ en: `Bank ${bank}`, ja: `バンク${bank}` })}
        </text>
        <rect
          x={LABEL_W - 6}
          y={26}
          width={BANK_W + 12}
          height={GRID_BOTTOM - 20}
          rx={10}
          strokeWidth={active("bank") ? 2.5 : 1}
          style={{ fill: "none", stroke: active("bank") ? FIELD_COLOR.bank : "var(--line)" }}
        />
        {Array.from({ length: COLS }, (_, c) => (
          <text key={c} x={cellX(c) + CELL_W / 2} y={41} textAnchor="middle" fontSize={10} style={{ fill: "var(--muted)" }}>
            {c}
          </text>
        ))}
        <rect
          x={LABEL_W}
          y={GRID_Y - 2}
          width={DECODER_W}
          height={GRID_BOTTOM - GRID_Y + 4}
          rx={5}
          style={{ fill: "var(--panel-2)", stroke: "var(--line)" }}
        />
        {Array.from({ length: ROWS }, (_, r) => {
          const lit = r === at.row && active("row");
          return (
            <g key={r}>
              <rect x={LABEL_W + 2} y={cellY(r)} width={DECODER_W - 4} height={CELL_H} rx={4} style={{ fill: lit ? FIELD_COLOR.row : "transparent" }} />
              <text
                x={LABEL_W + DECODER_W / 2}
                y={cellY(r) + 14}
                textAnchor="middle"
                fontSize={11}
                fontWeight={lit ? 800 : 400}
                style={{ fill: lit ? "var(--bg)" : "var(--muted)", fontFamily: "var(--mono)" }}
              >
                {r}
              </text>
              {lit && (
                <g style={{ stroke: FIELD_COLOR.row }}>
                  <motion.line
                    x1={LABEL_W + DECODER_W}
                    x2={cellX(COLS - 1) + CELL_W + 2}
                    y1={cellY(r) + CELL_H / 2}
                    y2={cellY(r) + CELL_H / 2}
                    strokeWidth={3}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5 }}
                  />
                </g>
              )}
              {Array.from({ length: COLS }, (_, c) => {
                const bit = storedBit({ bank, row: r, col: c });
                const target = chosen && r === at.row && c === at.col;
                const inRow = r === at.row && active("row");
                return (
                  <g key={c} className="addressing-cell" onClick={() => onPick(joinAddress({ bank, row: r, col: c }))}>
                    <rect
                      x={cellX(c)}
                      y={cellY(r)}
                      width={CELL_W}
                      height={CELL_H}
                      rx={4}
                      strokeWidth={target ? 2.5 : inRow ? 2 : 1}
                      strokeDasharray={target && !reached("column") ? "4 3" : undefined}
                      style={{ fill: charge(bit), stroke: target ? FIELD_COLOR.col : inRow ? FIELD_COLOR.row : "var(--line)" }}
                    />
                    <text
                      x={cellX(c) + CELL_W / 2}
                      y={cellY(r) + 14}
                      textAnchor="middle"
                      fontSize={11}
                      style={{ fill: bit ? "var(--text)" : "var(--muted)", fontFamily: "var(--mono)" }}
                    >
                      {bit}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
        {read.rowBuffer.map((bit, c) => {
          const filled = active("copy");
          const picked = c === at.col && active("column");
          return (
            <motion.g key={c} animate={{ opacity: active("column") && !picked ? 0.35 : 1 }}>
              <rect
                x={cellX(c)}
                y={BUFFER_Y}
                width={CELL_W}
                height={24}
                rx={4}
                strokeWidth={picked ? 2.5 : 1}
                strokeDasharray={filled ? undefined : "3 3"}
                style={{ fill: filled ? charge(bit) : "transparent", stroke: picked ? FIELD_COLOR.col : "var(--line)" }}
              />
              {filled && (
                <motion.text
                  x={cellX(c) + CELL_W / 2}
                  y={BUFFER_Y + 17}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  style={{ fontFamily: "var(--mono)" }}
                >
                  <tspan style={{ fill: "var(--text)" }}>{bit}</tspan>
                </motion.text>
              )}
            </motion.g>
          );
        })}
      </motion.g>

      {chosen && PHASES[step] === "copy" && (
        <g style={{ fill: "color-mix(in srgb, var(--electron) 60%, transparent)" }}>
          {read.rowBuffer.map((_, c) => (
            <motion.rect
              key={`${address}-${c}`}
              x={cellX(c) + 4}
              y={cellY(at.row) + 4}
              width={CELL_W - 8}
              height={CELL_H - 8}
              rx={3}
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: BUFFER_Y - cellY(at.row) + 2, opacity: 0.2 }}
              transition={{ duration: 0.6, delay: c * 0.03, ease: "easeIn" }}
            />
          ))}
        </g>
      )}
      {active("column") && (
        <g style={{ stroke: FIELD_COLOR.col, fill: FIELD_COLOR.col }}>
          <motion.path
            d={`M${colCenter} ${BUFFER_Y + 26} V${OUT_Y - 18}`}
            strokeWidth={3}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4 }}
          />
          <path d={`M${colCenter - 6} ${BUFFER_Y + 40} l6 8 l6 -8 z`} strokeWidth={0} />
        </g>
      )}
      {active("done") && (
        <g style={{ fill: "var(--panel-2)", stroke: FIELD_COLOR.col }}>
          <motion.circle cx={colCenter} cy={OUT_Y} r={16} strokeWidth={3} initial={{ scale: 0.4 }} animate={{ scale: 1 }} />
          <text
            x={colCenter}
            y={OUT_Y + 6}
            textAnchor="middle"
            fontSize={17}
            fontWeight={800}
            strokeWidth={0}
            style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}
          >
            {read.bit}
          </text>
        </g>
      )}
    </svg>
  );
}

export function FindCell() {
  const t = useT();
  const [address, setAddress] = useState(0b1_010_011);
  const [step, setStep] = useState(0);
  const running = step > 0 && step < PHASES.length - 1;
  useTicker(running, 1100, () => setStep((s) => Math.min(s + 1, PHASES.length - 1)));

  const read = readCell(address);
  const bits = addressBits(address);
  const choose = (a: number) => {
    setAddress(a);
    setStep(0);
  };

  return (
    <Stage
      title={{ en: "Find a cell", ja: "セルを探す" }}
      hint={{
        en: "Flip the address bits or click any cell, then press Read and watch the chip find it.",
        ja: "アドレスのビットを切り替えるか、好きなセルをクリックしましょう。次に「読み出す」を押して、チップがそのセルを探すようすを見ましょう。",
      }}
    >
      <div className="addressing-banks">
        {Array.from({ length: BANKS }, (_, b) => (
          <BankSvg key={b} bank={b} read={read} address={address} step={step} onPick={choose} />
        ))}
      </div>

      <div className="addressing-bits">
        {FIELDS.map((field) => {
          const own = bits.filter((b) => b.field === field);
          const value = parseInt(own.map((b) => b.bit).join(""), 2);
          return (
            <div key={field} className="addressing-field" style={{ borderColor: FIELD_COLOR[field] }}>
              <div className="addressing-field-name" style={{ color: FIELD_COLOR[field] }}>
                {t(FIELD_NAME[field])} {value}
              </div>
              <div className="addressing-field-bits">
                {own.map((b) => (
                  <BitSwitch key={b.place} value={b.bit === 1} label={`A${b.place}`} onToggle={() => choose(flipBit(address, b.place))} />
                ))}
              </div>
            </div>
          );
        })}
        <div className="addressing-address mono">
          {t({ en: "address", ja: "アドレス" })} = {address}
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setStep(1)} disabled={running}>
          {t({ en: "Read", ja: "読み出す" })}
        </button>
      </div>
      <p className="addressing-status" aria-live="polite">
        {t(CAPTION[PHASES[step]!](read, bits.map((b) => b.bit).join("")))}
      </p>
    </Stage>
  );
}
