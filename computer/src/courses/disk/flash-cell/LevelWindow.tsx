import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { BITS, CELL_TYPES, layout, type CellType } from "./levels";

/** Typical program/erase cycles a block survives. */
const ENDURANCE: Readonly<Record<CellType, Bi>> = {
  SLC: { en: "50,000 to 100,000", ja: "5万〜10万回", fr: "50 000 à 100 000" },
  MLC: { en: "3,000 to 10,000", ja: "3,000〜10,000回", fr: "3 000 à 10 000" },
  TLC: { en: "1,000 to 3,000", ja: "1,000〜3,000回", fr: "1 000 à 3 000" },
  QLC: { en: "about 1,000 or fewer", ja: "約1,000回以下", fr: "environ 1 000 ou moins" },
};

const X0 = 20;
const W = 440;
const BASE = 130;
const PEAK = 50;
const px = (v: number) => X0 + v * W;

/** A bell-shaped hump over one threshold voltage range. Every hump has the same commands, so `d` can animate. */
function hump(lo: number, hi: number) {
  const a = px(lo);
  const b = px(hi);
  const w = b - a;
  const m = (a + b) / 2;
  return `M ${a} ${BASE} C ${a + 0.4 * w} ${BASE} ${a + 0.3 * w} ${PEAK} ${m} ${PEAK} S ${b - 0.4 * w} ${BASE} ${b} ${BASE} Z`;
}

export function LevelWindow() {
  const t = useT();
  const [type, setType] = useState<CellType>("SLC");
  const { ranges, refs } = layout(type);
  const n = ranges.length;
  const vertical = n > 8;

  return (
    <>
      <div className="fc-pills" role="radiogroup" aria-label={t({ en: "Bits per cell", ja: "1セルあたりのビット数", fr: "Bits par cellule" })}>
        {CELL_TYPES.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={c === type}
            className={c === type ? "fc-pill active" : "fc-pill"}
            onClick={() => setType(c)}
          >
            {c} <span className="fc-pill-bits">{t({ en: `${BITS[c]} bit${BITS[c] > 1 ? "s" : ""}`, ja: `${BITS[c]}ビット`, fr: `${BITS[c]} bit${BITS[c] > 1 ? "s" : ""}` })}</span>
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 480 210"
        width="100%"
        role="img"
        aria-label={t({
          en: `${type}: ${n} threshold voltage ranges in the same window, ${n - 1} read voltages`,
          ja: `${type}：同じ幅に ${n} 個のしきい値電圧の範囲、読み出し電圧は ${n - 1} 個`,
          fr: `${type} : ${n} plages de tension de seuil dans la même fenêtre, ${n - 1} tensions de lecture`,
        })}
      >
        <rect x={X0} y={PEAK - 22} width={W} height={BASE - PEAK + 22} rx={6} fill="var(--panel-2)" />
        <line x1={X0} x2={X0 + W} y1={BASE} y2={BASE} stroke="var(--line)" strokeWidth={2} />
        <g fill="var(--accent-2)" fillOpacity={0.55} stroke="var(--accent-2)" strokeWidth={1.5}>
          <AnimatePresence initial={false}>
            {ranges.map((r, i) => (
              <motion.path
                key={i}
                initial={{ opacity: 0, d: hump(r.lo, r.hi) }}
                animate={{ opacity: 1, d: hump(r.lo, r.hi) }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            ))}
          </AnimatePresence>
        </g>
        <g stroke="var(--warn)" strokeWidth={1.5} strokeDasharray="4 3">
          <AnimatePresence initial={false}>
            {refs.map((v, i) => (
              <motion.line
                key={i}
                y1={PEAK - 18}
                y2={BASE}
                initial={{ opacity: 0, x1: px(v), x2: px(v) }}
                animate={{ opacity: 1, x1: px(v), x2: px(v) }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            ))}
          </AnimatePresence>
        </g>
        <g fontFamily="var(--mono)" fontSize={vertical ? 12 : 15} fill="var(--text)">
          {ranges.map((r, i) => {
            const x = px((r.lo + r.hi) / 2);
            return vertical ? (
              <text key={`${type}-${i}`} x={x} y={BASE + 8} textAnchor="end" dominantBaseline="middle" transform={`rotate(-90 ${x} ${BASE + 8})`}>
                {r.bits}
              </text>
            ) : (
              <text key={`${type}-${i}`} x={x} y={BASE + 22} textAnchor="middle">
                {r.bits}
              </text>
            );
          })}
        </g>
        <text x={X0 + 4} y={PEAK - 30} fontSize={14} fill="var(--warn)">
          <T en="dashed lines: read voltages" ja="点線：読み出し電圧" fr="pointillés : tensions de lecture" />
        </text>
        <text x={X0} y={200} fontSize={14} fill="var(--muted)">
          <T en="◂ fewer electrons" ja="◂ 電子が少ない" fr="◂ moins d’électrons" />
        </text>
        <text x={X0 + W} y={200} fontSize={14} fill="var(--muted)" textAnchor="end">
          <T en="more electrons ▸" ja="電子が多い ▸" fr="plus d’électrons ▸" />
        </text>
        <text x={X0 + W / 2} y={200} fontSize={14} fill="var(--muted)" textAnchor="middle">
          <T en="threshold voltage" ja="しきい値電圧" fr="tension de seuil" />
        </text>
      </svg>
      <dl className="fc-stats">
        <div>
          <dt>
            <T en="levels to tell apart" ja="区別するレベルの数" fr="niveaux à distinguer" />
          </dt>
          <dd>{n}</dd>
        </div>
        <div>
          <dt>
            <T en="read voltages" ja="読み出し電圧の数" fr="tensions de lecture" />
          </dt>
          <dd>{n - 1}</dd>
        </div>
        <div>
          <dt>
            <T en="bits per cell, compared with SLC" ja="1つのセルに入るビット（SLC比）" fr="bits par cellule, par rapport à la SLC" />
          </dt>
          <dd>×{BITS[type]}</dd>
        </div>
        <div>
          <dt>
            <T en="typical program/erase cycles" ja="書き込み・消去サイクルの目安" fr="cycles d’écriture-effacement typiques" />
          </dt>
          <dd>{t(ENDURANCE[type])}</dd>
        </div>
      </dl>
    </>
  );
}
