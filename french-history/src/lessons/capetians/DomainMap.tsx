import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { project } from "../../components/geo";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { KingdomMap } from "../medieval-map/KingdomMap";
import { REGIONS, type RegionId } from "../medieval-map/regions";
import { HOLDERS, holderIn, shares, SNAPSHOTS, type Holder } from "./domain";

const COLOR: Record<Holder, string> = { king: "var(--cp-king)", england: "var(--cp-england)", lord: "var(--cp-lord)" };

const HOLDER_NAME: Record<Holder, Bi> = {
  king: { en: "The king and his family", ja: "王とその一族" },
  england: { en: "The king of England", ja: "イングランド王" },
  lord: { en: "Other lords", ja: "ほかの諸侯" },
};

const PARIS = project([2.35, 48.86]);

export function DomainMap() {
  const t = useT();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [region, setRegion] = useState<RegionId | null>(null);
  const s = SNAPSHOTS[i]!;
  const share = shares(s);

  useTicker(playing, 2600, () => {
    if (i >= SNAPSHOTS.length - 1) setPlaying(false);
    else setI(i + 1);
  });

  const play = () => {
    if (i >= SNAPSHOTS.length - 1) setI(0);
    setPlaying(!playing);
  };

  return (
    <div className="cp-domain">
      <div className="cp-domain-map">
        <KingdomMap
          label={{ en: `Who held the kingdom of France in ${s.year}`, ja: `${s.year}年のフランス王国の領有者` }}
          fill={(id) => COLOR[holderIn(s, id)]}
          selected={region}
          onPick={(id) => setRegion(id === region ? null : id)}
        >
          <g className="cp-paris">
            <circle cx={PARIS[0]} cy={PARIS[1]} r={3.5} />
            <text x={PARIS[0] - 5} y={PARIS[1] + 12} textAnchor="end">
              {t({ en: "Paris", ja: "パリ" })}
            </text>
          </g>
          <AnimatePresence>
            {s.marks.map((m) => {
              const [x, y] = project(m.at);
              return (
                <motion.g
                  key={`${s.year}-${m.label.en}`}
                  className="cp-mark"
                  initial={{ opacity: 0, y: -14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.4 }}
                >
                  <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={15}>
                    {m.icon}
                  </text>
                  <text x={x} y={m.above ? y - 12 : y + 18} textAnchor="middle" className="cp-mark-label">
                    {t(m.label)}
                  </text>
                </motion.g>
              );
            })}
          </AnimatePresence>
        </KingdomMap>
        <p className="cp-region-note">
          {region ? (
            <>
              <strong>{t(REGIONS[region].name)}</strong>
              {t({ en: ` in ${s.year}: `, ja: `（${s.year}年）：` })}
              {t(HOLDER_NAME[holderIn(s, region)])}
            </>
          ) : (
            <T en="Click a region to see who held it." ja="地域をクリックすると、だれのものかがわかります。" />
          )}
        </p>
      </div>

      <div className="cp-domain-side">
        <div className="cp-year-row">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={s.year}
              className="cp-year"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              {t(formatYear(s.year))}
            </motion.span>
          </AnimatePresence>
          <span className="cp-king-name">👑 {t(s.king)}</span>
        </div>
        <div className="cp-step-title">{t(s.title)}</div>
        <p className="cp-step-text">{t(s.text)}</p>

        <div className="cp-share" aria-label={t({ en: "Share of the kingdom's land", ja: "王国の土地の割合" })}>
          {HOLDERS.map((h) => (
            <motion.div
              key={h}
              className={`cp-share-seg ${h}`}
              initial={false}
              animate={{ width: `${share[h] * 100}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
            />
          ))}
        </div>
        <ul className="cp-share-legend">
          {HOLDERS.map((h) => (
            <li key={h}>
              <span className={`cp-swatch ${h}`} aria-hidden />
              {t(HOLDER_NAME[h])}
              <span className="cp-pct">{Math.round(share[h] * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="cp-domain-controls">
        <button type="button" className="btn primary" onClick={play}>
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <input
          type="range"
          min={0}
          max={SNAPSHOTS.length - 1}
          step={1}
          value={i}
          onChange={(e) => {
            setPlaying(false);
            setI(Number(e.target.value));
          }}
          aria-label={t({ en: "Year", ja: "年" })}
          aria-valuetext={t(formatYear(s.year))}
        />
        <div className="cp-ticks">
          {SNAPSHOTS.map((x, j) => (
            <button
              key={x.year}
              type="button"
              className={j === i ? "cp-tick active" : "cp-tick"}
              onClick={() => {
                setPlaying(false);
                setI(j);
              }}
            >
              {x.year}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
