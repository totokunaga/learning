import { motion } from "motion/react";
import { useT } from "../../../i18n";

export const CELL = {
  wordY: 40,
  bitX: 170,
  bitTop: 20,
  wireY: 110,
  gateX: 285,
  body: { x: 250, y: 96, w: 70, h: 28 },
  cap: { x: 400, y: 132, w: 70, h: 160 },
} as const;

const capX = CELL.cap.x + CELL.cap.w / 2;
const FLOW_PATH = `M${CELL.bitX} ${CELL.wireY} H${capX} V${CELL.cap.y}`;

/** A color between OFF (0) and the ON accent (1). */
export const level = (v: number) => `color-mix(in srgb, var(--accent) ${Math.round(v * 100)}%, var(--off))`;

export type Flow = "in" | "out" | null;

type Props = {
  charge: number;
  wordLine: boolean;
  bitLine: number;
  bitBottom: number;
  flow: Flow;
  /** How long the capacitor takes to show a new charge. */
  fillSeconds?: number;
};

/** One DRAM cell: a bit line, a word line, a transistor and a tall capacitor. */
export function CellCircuit({ charge, wordLine, bitLine, bitBottom, flow, fillSeconds = 0.12 }: Props) {
  const t = useT();
  const inner = { x: CELL.cap.x + 6, y: CELL.cap.y + 6, w: CELL.cap.w - 12, h: CELL.cap.h - 12 };
  const plus = Math.round(charge * 5);
  return (
    <g>
      <path
        d={`M${CELL.bitX - 20} ${CELL.wordY} H560`}
        strokeWidth={6}
        strokeLinecap="round"
        style={{ stroke: wordLine ? "var(--accent-2)" : "var(--off)", transition: "stroke .3s" }}
      />
      <path
        d={`M${CELL.gateX} ${CELL.wordY} V${CELL.body.y - 8}`}
        strokeWidth={4}
        style={{ stroke: wordLine ? "var(--accent-2)" : "var(--off)", transition: "stroke .3s" }}
      />
      <rect
        x={CELL.body.x + 2}
        y={CELL.body.y - 10}
        width={CELL.body.w - 4}
        height={6}
        rx={2}
        style={{ fill: wordLine ? "var(--accent-2)" : "var(--off)", transition: "fill .3s" }}
      />
      <text x={556} y={CELL.wordY - 12} textAnchor="end" fontSize={13} fontWeight={700} style={{ fill: wordLine ? "var(--accent-2)" : "var(--muted)" }}>
        {t(wordLine ? { en: "word line: ON", ja: "ワード線：ON", fr: "ligne de mot : ON" } : { en: "word line: OFF", ja: "ワード線：OFF", fr: "ligne de mot : OFF" })}
      </text>

      <path
        d={`M${CELL.bitX} ${CELL.bitTop} V${bitBottom}`}
        strokeWidth={6}
        strokeLinecap="round"
        style={{ stroke: level(bitLine), transition: "stroke .4s" }}
      />
      <text x={CELL.bitX + 10} y={CELL.bitTop + 12} fontSize={13} fontWeight={700} fill="var(--muted)">
        {t({ en: "bit line", ja: "ビット線", fr: "ligne de bit" })}
      </text>

      <path d={`M${CELL.bitX} ${CELL.wireY} H${CELL.body.x}`} stroke="var(--muted)" strokeWidth={4} />
      <path d={`M${CELL.body.x + CELL.body.w} ${CELL.wireY} H${capX} V${CELL.cap.y}`} stroke="var(--muted)" strokeWidth={4} fill="none" />
      <rect
        x={CELL.body.x}
        y={CELL.body.y}
        width={CELL.body.w}
        height={CELL.body.h}
        rx={6}
        strokeWidth={2}
        style={{ fill: wordLine ? "color-mix(in srgb, var(--accent-2) 35%, var(--panel))" : "var(--panel-2)", stroke: "var(--muted)", transition: "fill .3s" }}
      />
      <text x={CELL.gateX} y={CELL.body.y + 19} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: wordLine ? "var(--text)" : "var(--muted)" }}>
        {t(wordLine ? { en: "ON", ja: "ON", fr: "ON" } : { en: "OFF", ja: "OFF", fr: "OFF" })}
      </text>
      <text x={CELL.gateX} y={CELL.body.y + CELL.body.h + 18} textAnchor="middle" fontSize={12} fill="var(--muted)">
        {t({ en: "transistor", ja: "トランジスタ", fr: "transistor" })}
      </text>

      {flow && (
        <g stroke="var(--accent)">
          <motion.path
            d={FLOW_PATH}
            fill="none"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="1 13"
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: flow === "in" ? -14 : 14 }}
            transition={{ duration: 0.35, ease: "linear", repeat: Infinity }}
          />
        </g>
      )}

      <rect x={CELL.cap.x} y={CELL.cap.y} width={CELL.cap.w} height={CELL.cap.h} rx={14} fill="var(--bg)" stroke="var(--muted)" strokeWidth={2} />
      <g fill="var(--accent)">
        <motion.rect
          x={inner.x}
          y={inner.y}
          width={inner.w}
          height={inner.h}
          rx={9}
          style={{ originY: 1 }}
          initial={false}
          animate={{ scaleY: charge }}
          transition={{ duration: fillSeconds, ease: fillSeconds > 0.2 ? "easeInOut" : "linear" }}
        />
      </g>
      <g fill="var(--bg)" fontSize={18} fontWeight={900} textAnchor="middle">
        {Array.from({ length: plus }, (_, i) => (
          <text key={i} x={capX} y={inner.y + inner.h - 10 - i * 26}>
            +
          </text>
        ))}
      </g>
      <text x={CELL.cap.x + CELL.cap.w + 12} y={CELL.cap.y + 18} fontSize={13} fontWeight={700} fill="var(--muted)">
        {t({ en: "capacitor", ja: "コンデンサ", fr: "condensateur" })}
      </text>
      <text x={CELL.cap.x + CELL.cap.w + 12} y={CELL.cap.y + 40} fontSize={13} fontFamily="var(--mono)" fill="var(--text)">
        {Math.round(charge * 100)}%
      </text>
    </g>
  );
}
