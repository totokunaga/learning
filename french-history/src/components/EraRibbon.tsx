import { motion } from "motion/react";
import { formatEra, formatYear, position, type Era } from "../lessons/era";
import { useT, type Bi } from "../i18n";

const TICKS = [-500, 500, 1000, 1500] as const;
const pct = (y: number) => `${position(y) * 100}%`;

/** The whole course as one bar, with every lesson's span and the current one lit. */
export function EraRibbon({ eras, current, onPick, titles }: { eras: readonly Era[]; current: number; onPick: (i: number) => void; titles: readonly Bi[] }) {
  const t = useT();
  const era = eras[current]!;
  return (
    <div className="ribbon">
      <div className="ribbon-track">
        {eras.map((e, i) => (
          <button
            key={i}
            type="button"
            className={i === current ? "ribbon-span active" : "ribbon-span"}
            style={{ left: pct(e.from), width: `calc(${pct(e.to)} - ${pct(e.from)})` }}
            onClick={() => onPick(i)}
            aria-label={`${t(titles[i]!)}, ${t(formatEra(e))}`}
          />
        ))}
        <motion.div
          className="ribbon-now"
          initial={false}
          animate={{ left: pct(era.from), width: `calc(${pct(era.to)} - ${pct(era.from)})` }}
          transition={{ type: "spring", stiffness: 140, damping: 20 }}
        />
      </div>
      <div className="ribbon-ticks" aria-hidden>
        {TICKS.map((y) => (
          <span key={y} style={{ left: pct(y) }}>
            {t(formatYear(y))}
          </span>
        ))}
      </div>
    </div>
  );
}
