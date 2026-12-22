import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../i18n";
import { formatYear } from "../era";
import { svgPath } from "../medieval-map/geometry";
import { REGIONS } from "../medieval-map/regions";
import { KINGDOMS, RAIDS, STEPS, type KingdomId, type Split } from "./after";
import { BRITTANY, KINGDOM_RINGS, NORMANDY_911, PLACES, PLACE_NAMES, projectEurope } from "./europe";
import { EuropeMap, Pin, pathOfRings, zoomOf } from "./EuropeMap";

const IDS: readonly KingdomId[] = ["west", "middle", "east"];

/** How far each kingdom drifts apart when the empire splits, in map pixels. */
const DRIFT: Record<KingdomId, readonly [number, number]> = { west: [-5, 2], middle: [0, 0], east: [5, -3] };

const toneOf = (id: KingdomId, split: Split) => (split === "one" ? "empire" : split === "three" ? id : id === "west" ? "west" : "dim");

const CAPETIAN_LANDS = pathOfRings([REGIONS.paris.ring, REGIONS.orleans.ring]);

export function AfterMap() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const zoom = zoomOf(step.view);

  return (
    <div className="ch-after">
      <div className="ch-steps" role="group" aria-label={t({ en: "Steps", ja: "ステップ" })}>
        {STEPS.map((s, i) => (
          <button key={s.year} type="button" className={i === index ? "ch-chip active" : "ch-chip"} onClick={() => setIndex(i)}>
            {s.year}
          </button>
        ))}
      </div>
      <div className="ch-map-wrap wide">
        <EuropeMap
          label={{ en: `Western Europe in ${step.year}`, ja: `${step.year}年の西ヨーロッパ` }}
          view={step.view}
          clipped={
            <>
              {IDS.map((id) => (
                <motion.g
                  key={id}
                  initial={false}
                  animate={step.split === "three" ? { x: DRIFT[id][0], y: DRIFT[id][1] } : { x: 0, y: 0 }}
                  transition={{ type: "spring", stiffness: 90, damping: 9 }}
                >
                  <path d={pathOfRings([KINGDOM_RINGS[id]])} className={`ch-kingdom ${toneOf(id, step.split)}`} />
                </motion.g>
              ))}
              <path d={pathOfRings([BRITTANY])} className="ch-kingdom bretons" />
              <AnimatePresence>
                {step.normandy && (
                  <motion.path
                    key="normandy"
                    d={pathOfRings([NORMANDY_911])}
                    className="ch-normandy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.6, 1] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.6 }}
                  />
                )}
                {step.capetian && (
                  <motion.path
                    key="capet"
                    d={CAPETIAN_LANDS}
                    className="ch-capet"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.6, 1] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.6 }}
                  />
                )}
              </AnimatePresence>
            </>
          }
        >
          {step.split === "three" &&
            IDS.map((id) => {
              const [x, y] = projectEurope(KINGDOMS[id].label);
              return (
                <motion.text
                  key={id}
                  className="ch-king"
                  x={x}
                  y={y}
                  textAnchor="middle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {t(KINGDOMS[id].king)}
                </motion.text>
              );
            })}
          {index === 0 && (
            <text className="ch-king" x={projectEurope([8.0, 47.6])[0]} y={projectEurope([8.0, 47.6])[1]} textAnchor="middle">
              {t({ en: "Empire of Louis the Pious", ja: "ルートヴィヒ敬虔王の帝国" })}
            </text>
          )}
          {step.raids &&
            RAIDS.map((raid, i) => {
              const pts = raid.route.map(projectEurope);
              return (
                <g key={raid.target} className="ch-raid">
                  <motion.path
                    d={svgPath([pts], false)}
                    strokeWidth={2.2 / zoom}
                    strokeDasharray={`${5 / zoom} ${3 / zoom}`}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2.2, delay: 0.9 + i * 0.4, ease: "easeInOut" }}
                  />
                  <motion.circle
                    r={4 / zoom}
                    initial={{ cx: pts[0]![0], cy: pts[0]![1], opacity: 0 }}
                    animate={{ cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]), opacity: 1 }}
                    transition={{ duration: 2.2, delay: 0.9 + i * 0.4, ease: "easeInOut" }}
                  />
                  <text
                    x={pts.at(-1)![0] + 7 / zoom}
                    y={pts.at(-1)![1] + 12 / zoom}
                    fontSize={9 / zoom}
                    strokeWidth={2.5 / zoom}
                    className="ch-raid-year"
                  >
                    {t(formatYear(raid.year))}
                  </text>
                </g>
              );
            })}
          {step.places.map((id) => (
            <Pin
              key={id}
              at={projectEurope(PLACES[id])}
              name={t(PLACE_NAMES[id])}
              zoom={zoom}
              tone={id === step.places[0] ? "hot" : "plain"}
              anchor={id === "orleans" || id === "nantes" ? "end" : "start"}
            />
          ))}
          {step.normandy && (
            <text className="ch-region-tag" x={projectEurope([0.2, 50.15])[0]} y={projectEurope([0.2, 50.15])[1]} fontSize={10 / zoom} strokeWidth={2.5 / zoom}>
              {t({ en: "Rollo's Normandy", ja: "ロロのノルマンディー" })}
            </text>
          )}
          {step.capetian && (
            <text className="ch-region-tag" x={projectEurope([2.9, 47.5])[0]} y={projectEurope([2.9, 47.5])[1]} fontSize={10 / zoom} strokeWidth={2.5 / zoom}>
              {t({ en: "Hugh Capet's lands", ja: "ユーグ・カペーの領地" })}
            </text>
          )}
        </EuropeMap>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step.year}
          className="ch-card"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <div className="ch-card-head">
            <span className="ch-card-year">{t(formatYear(step.year))}</span>
            <strong>{t(step.title)}</strong>
          </div>
          <p>{t(step.text)}</p>
          {step.split === "three" && (
            <ul className="ch-shares">
              {IDS.map((id) => (
                <li key={id}>
                  <span className={`ch-swatch ${id}`} />
                  <strong>{t(KINGDOMS[id].king)}</strong>
                  {t({ en: ": ", ja: "：" })}
                  {t(KINGDOMS[id].became)}
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="controls">
        <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
          <T en="Back" ja="戻る" />
        </button>
        <button type="button" className="btn primary" disabled={index === STEPS.length - 1} onClick={() => setIndex((i) => i + 1)}>
          <T en="Next" ja="次へ" />
        </button>
      </div>
    </div>
  );
}
