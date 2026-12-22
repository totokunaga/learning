import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { project } from "../../components/geo";
import { useTicker } from "../../components/ui";
import { T, useT } from "../../i18n";
import { KingdomMap } from "../medieval-map/KingdomMap";
import { HOLDER } from "./holders";
import { JOURNEY, legKm, totalKm } from "./journey";
import { holderAt, SNAPSHOTS } from "./war";

const SPRING_1429 = SNAPSHOTS.find((s) => s.when[0] === 1429)!;
const POINTS = JOURNEY.map((s) => project(s.at));
const km = (n: number) => Math.round(n / 10) * 10;

export function JourneyMap() {
  const t = useT();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stop = JOURNEY[step]!;
  const [x, y] = POINTS[step]!;

  useTicker(playing, 2400, () => {
    if (step === JOURNEY.length - 1) setPlaying(false);
    else setStep(step + 1);
  });

  return (
    <div className="hy-journey">
      <div className="hy-journey-map">
        <KingdomMap
          label={{ en: "Map of Joan of Arc's journey", ja: "ジャンヌ・ダルクの旅の地図" }}
          fill={(id) => `color-mix(in srgb, ${HOLDER[holderAt(SPRING_1429, id)].color} 55%, var(--panel))`}
        >
          <g className="hy-route">
            {POINTS.slice(1, step + 1).map(([x2, y2], i) => {
              const [x1, y1] = POINTS[i]!;
              return (
                <motion.path
                  key={i}
                  d={`M${x1} ${y1} L${x2} ${y2}`}
                  initial={{ pathLength: i === step - 1 ? 0 : 1 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: "easeInOut" }}
                />
              );
            })}
          </g>
          {POINTS.map(([px, py], i) => (
            <circle
              key={JOURNEY[i]!.id}
              cx={px}
              cy={py}
              r={i === step ? 0 : 3.5}
              className={i <= step ? "hy-stop visited" : "hy-stop"}
              onClick={() => setStep(i)}
            >
              <title>{t(JOURNEY[i]!.place)}</title>
            </circle>
          ))}
          <g className="hy-joan">
            <motion.circle
              r={7}
              initial={false}
              animate={{ cx: x, cy: y }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
            />
          </g>
          <motion.text
            key={stop.id}
            className="hy-stop-label"
            x={x}
            y={y - 12}
            textAnchor={x > 300 ? "end" : x < 120 ? "start" : "middle"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {t(stop.place)}
          </motion.text>
        </KingdomMap>
        <ul className="hy-legend">
          {(["france", "england", "burgundy", "brittany"] as const).map((h) => (
            <li key={h}>
              <span className="hy-swatch faded" style={{ background: HOLDER[h].color }} />
              {t(HOLDER[h].name)}
            </li>
          ))}
        </ul>
      </div>

      <div className="hy-journey-side">
        <div className="hy-pills" role="tablist" aria-label={t({ en: "Stops on the journey", ja: "旅の立ち寄り先" })}>
          {JOURNEY.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === step}
              className={i === step ? "hy-pill active" : i < step ? "hy-pill done" : "hy-pill"}
              onClick={() => setStep(i)}
            >
              <span className="hy-pill-num">{i + 1}</span> {t(s.place)}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={stop.id}
            className="hy-stop-card"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25 }}
          >
            <div className="hy-battle-head">
              <strong>{t(stop.place)}</strong>
              <span>{t(stop.date)}</span>
            </div>
            <p>{t(stop.text)}</p>
            {step > 0 && (
              <p className="hy-km">
                <T
                  en={<>About {km(legKm(step))} km from the last stop, {km(totalKm(step))} km since Domrémy, in straight lines.</>}
                  ja={<>前の場所から約{km(legKm(step))} km、ドンレミから合計約{km(totalKm(step))} km（どちらも直線距離）。</>}
                />
              </p>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="controls">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
            <T en="Back" ja="戻る" />
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (step === JOURNEY.length - 1) setStep(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <T en="Pause" ja="一時停止" /> : <T en="Follow Joan" ja="ジャンヌを追う" />}
          </button>
          <button type="button" className="btn" disabled={step === JOURNEY.length - 1} onClick={() => setStep(step + 1)}>
            <T en="Next stop" ja="次の場所" />
          </button>
        </div>
      </div>
    </div>
  );
}
