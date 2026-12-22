import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { BitSwitch } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { BAND_GHZ, BANDS, demodulate, waveform, wavelengthCm, type Band, type Bit, type Keying } from "./wave";

const W = 640;
const MID = 80;
const AMP = 58;

const KEYING_TEXT: Record<Keying, { button: Bi; rule: Bi }> = {
  amplitude: {
    button: { en: "Change the height", ja: "高さを変える" },
    rule: { en: "A tall wave means 1. A short wave means 0.", ja: "高い波が1、低い波が0です。" },
  },
  phase: {
    button: { en: "Flip the wave", ja: "波を反転させる" },
    rule: {
      en: "A wave that matches the dashed reference means 1. An upside-down wave means 0.",
      ja: "点線の基準の波と同じ向きなら1、上下が逆なら0です。",
    },
  },
};

const PER_SECOND: Record<Band, Bi> = { "2.4": { en: "2.4 billion", ja: "24億" }, "5": { en: "5 billion", ja: "50億" } };

function pathOf(points: readonly { x: number; y: number }[]) {
  return points.map((p, k) => `${k ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("");
}

export function BitsOnWave() {
  const t = useT();
  const [bits, setBits] = useState<Bit[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  const [keying, setKeying] = useState<Keying>("phase");
  const [band, setBand] = useState<Band>("2.4");
  const ghz = BAND_GHZ[band];
  const samples = useMemo(() => waveform(bits, keying, ghz), [bits, keying, ghz]);
  const read = demodulate(samples, bits.length, keying);
  const sym = W / bits.length;
  const wave = pathOf(samples.map((s) => ({ x: s.t * sym, y: MID - s.y * AMP })));
  const ref = pathOf(samples.map((s) => ({ x: s.t * sym, y: MID - s.ref * AMP })));
  const key = `${bits.join("")}-${keying}-${band}`;
  const lambda = wavelengthCm(ghz);

  const flip = (k: number) => setBits(bits.map((b, i) => (i === k ? ((1 - b) as Bit) : b)));

  /** The ruler shows 0 to 15 cm. */
  const cm = (x: number) => 20 + x * 40;
  const wiggle = Array.from({ length: 41 }, (_, k) => ({ x: cm((k / 40) * lambda), y: 26 - Math.sin((k / 40) * 2 * Math.PI) * 16 }));

  return (
    <div className="wf-wave">
      <div className="wf-pills" role="radiogroup" aria-label={t({ en: "What the radio changes", ja: "無線機が変えるもの" })}>
        {(["amplitude", "phase"] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={k === keying} className={k === keying ? "wf-pill on" : "wf-pill"} onClick={() => setKeying(k)}>
            {t(KEYING_TEXT[k].button)}
          </button>
        ))}
        <span className="wf-pill-gap" />
        {BANDS.map((b) => (
          <button key={b} type="button" role="radio" aria-checked={b === band} className={b === band ? "wf-pill num on" : "wf-pill num"} onClick={() => setBand(b)}>
            {b} GHz
          </button>
        ))}
      </div>

      <div className="wf-bits" aria-label={t({ en: "Bits to send", ja: "送るビット" })}>
        {bits.map((b, k) => (
          <BitSwitch key={k} value={b === 1} onToggle={() => flip(k)} />
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${MID * 2}`} className="wf-wave-svg" role="img" aria-label={t(KEYING_TEXT[keying].rule)}>
        {bits.map((b, k) => (
          <rect key={k} x={k * sym} y={0} width={sym} height={MID * 2} className={b ? "wf-sym one" : "wf-sym"} />
        ))}
        {bits.map((_, k) => k > 0 && <line key={k} x1={k * sym} x2={k * sym} y1={4} y2={MID * 2 - 4} className="wf-sep" />)}
        <line x1={0} x2={W} y1={MID} y2={MID} className="wf-axis" />
        {keying === "phase" && <path d={ref} className="wf-ref" />}
        <g className="wf-line">
          <motion.path key={key} d={wave} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: "linear" }} />
        </g>
      </svg>

      <div className="wf-read" aria-live="polite">
        <span className="wf-read-label">
          <T en="Receiver reads" ja="受信側が読んだビット" />
        </span>
        <div className="wf-read-bits">
          {read.map((b, k) => (
            <motion.span
              key={`${key}-${k}`}
              className={b === bits[k] ? "wf-read-bit ok" : "wf-read-bit"}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: ((k + 1) / bits.length) * 1.4 }}
            >
              {b}
            </motion.span>
          ))}
        </div>
      </div>
      <p className="wf-rule">{t(KEYING_TEXT[keying].rule)}</p>

      <svg viewBox="-10 0 680 80" className="wf-ruler" role="img" aria-label={t({ en: `One wave is ${lambda.toFixed(1)} cm long`, ja: `波1つの長さは${lambda.toFixed(1)}cm` })}>
        <g className="wf-line">
          <motion.path key={band} d={pathOf(wiggle)} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
        </g>
        <line x1={cm(0)} x2={cm(15)} y1={50} y2={50} className="wf-ruler-line" />
        {Array.from({ length: 16 }, (_, k) => (
          <g key={k}>
            <line x1={cm(k)} x2={cm(k)} y1={50} y2={k % 5 === 0 ? 60 : 55} className="wf-ruler-line" />
            {k % 5 === 0 && (
              <text x={cm(k)} y={76} textAnchor="middle" className="wf-ruler-text">
                {k === 15 ? "15 cm" : k}
              </text>
            )}
          </g>
        ))}
        <line x1={cm(lambda)} x2={cm(lambda)} y1={6} y2={50} className="wf-ruler-mark" />
      </svg>
      <p className="wf-rule">
        {t({
          en: `At ${band} GHz the wave goes up and down ${PER_SECOND[band].en} times a second. In the air, one wave is ${lambda.toFixed(1)} cm long.`,
          ja: `${band} GHzでは、波が1秒に${PER_SECOND[band].ja}回上下します。空気中での波1つの長さは${lambda.toFixed(1)}cmです。`,
        })}
      </p>
    </div>
  );
}
