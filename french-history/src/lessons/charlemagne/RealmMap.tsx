import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { EuropeMap, Pin, pathOfRings } from "./EuropeMap";
import { PLACES, PLACE_NAMES, projectEurope } from "./europe";
import { AREAS, EVENTS, FIRST, LAST, eventAt, ringOf, statusAt, titleAt, type Status } from "./realm";

const STATUS: Record<Status, { name: Bi; className: string }> = {
  held: { name: { en: "Ruled by Charles", ja: "カールが支配" }, className: "held" },
  dependent: { name: { en: "Under his protection or paying tribute", ja: "カールの保護下、または貢ぎ物を納める" }, className: "dependent" },
  fighting: { name: { en: "At war with Charles", ja: "カールと戦争中" }, className: "fighting" },
  outside: { name: { en: "Outside his power", ja: "カールの力が及ばない" }, className: "outside" },
};

const LEGEND: readonly Status[] = ["held", "dependent", "fighting"];

const NEIGHBORS: readonly { at: readonly [number, number]; name: Bi }[] = [
  { at: [-4.8, 39.3], name: { en: "Emirate of Córdoba", ja: "後ウマイヤ朝" } },
  { at: [-2.2, 52.6], name: { en: "Anglo-Saxon kingdoms", ja: "アングロ・サクソン諸王国" } },
  { at: [9.0, 56.4], name: { en: "Danes", ja: "デーン人" } },
  { at: [14.6, 52.4], name: { en: "Slavs", ja: "スラヴ人" } },
  { at: [16.3, 38.9], name: { en: "Byzantine Empire", ja: "ビザンツ帝国" } },
];

const CROWN = "M-9 4 L-11 -7 L-5 -2 L0 -10 L5 -2 L11 -7 L9 4 Z";

export function RealmMap() {
  const t = useT();
  const hatch = `ch-hatch-${useId().replace(/:/g, "")}`;
  const [year, setYear] = useState(FIRST);
  const [playing, setPlaying] = useState(false);
  useTicker(playing, 380, () =>
    setYear((y) => {
      if (y >= LAST) {
        setPlaying(false);
        return y;
      }
      return y + 1;
    }),
  );
  const event = eventAt(year);
  const eventPlace = event.place && projectEurope(PLACES[event.place]);
  const [ax, ay] = projectEurope(PLACES.aachen);
  const [rx, ry] = projectEurope(PLACES.rome);

  return (
    <div className="ch-realm">
      <div className="ch-map-wrap">
        <EuropeMap
          label={{ en: `Charlemagne's realm in ${year}`, ja: `${year}年のカールの領土` }}
          clipped={
            <>
              <defs>
                <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="5" height="5" className="ch-hatch-bg" />
                  <line x1="0" y1="0" x2="0" y2="5" className="ch-hatch-line" />
                </pattern>
              </defs>
              {AREAS.map((a) => {
                const s = statusAt(a, year);
                return (
                  <path
                    key={a.id}
                    d={pathOfRings([ringOf(a.id)])}
                    className={`ch-area ${STATUS[s].className}`}
                    style={s === "fighting" ? { fill: `url(#${hatch})` } : undefined}
                  >
                    <title>{`${t(a.name)}: ${t(STATUS[s].name)}`}</title>
                  </path>
                );
              })}
            </>
          }
        >
          {NEIGHBORS.map((n) => (
            <text key={n.name.en} className="ch-neighbor" x={projectEurope(n.at)[0]} y={projectEurope(n.at)[1]} textAnchor="middle">
              {t(n.name)}
            </text>
          ))}
          {AREAS.filter((a) => statusAt(a, year) !== "outside").map((a) => {
            if (!a.label) return null;
            const [x, y] = projectEurope(a.label);
            return (
              <text key={a.id} className="ch-area-name" x={x} y={y} textAnchor="middle">
                {t(a.name)}
              </text>
            );
          })}
          <Pin at={[ax, ay]} name={t(PLACE_NAMES.aachen)} zoom={1} />
          <Pin at={[rx, ry]} name={t(PLACE_NAMES.rome)} zoom={1} />
          <AnimatePresence>
            {year >= 800 && (
              <motion.g
                key="crown"
                initial={{ scale: 3, opacity: 0, x: rx, y: ry - 14 }}
                animate={{ scale: 1, opacity: 1, x: rx, y: ry - 14 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 160, damping: 14 }}
              >
                <path className="ch-crown" d={CROWN} />
              </motion.g>
            )}
          </AnimatePresence>
          {eventPlace && (
            <motion.circle
              key={event.year}
              className="ch-pulse"
              cx={eventPlace[0]}
              cy={eventPlace[1]}
              initial={{ r: 2, opacity: 1 }}
              animate={{ r: 22, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          {event.place && event.place !== "aachen" && event.place !== "rome" && (
            <Pin at={projectEurope(PLACES[event.place])} name={t(PLACE_NAMES[event.place])} zoom={1} tone="hot" />
          )}
        </EuropeMap>
      </div>
      <div className="ch-side">
        <div className="ch-year">{t(formatYear(year))}</div>
        <AnimatePresence mode="wait">
          <motion.div key={t(titleAt(year))} className="ch-title" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            {t(titleAt(year))}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.p key={event.year} className="ch-event" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <strong>{t(formatYear(event.year))}</strong>
            {t({ en: ". ", ja: "、" })}
            {t(event.text)}
          </motion.p>
        </AnimatePresence>
        <ul className="ch-legend">
          {LEGEND.map((s) => (
            <li key={s}>
              <span className={`ch-swatch ${STATUS[s].className}`} />
              {t(STATUS[s].name)}
            </li>
          ))}
        </ul>
      </div>
      <div className="controls ch-controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (year >= LAST) setYear(FIRST);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play 46 years" ja="46年を再生" />}
        </button>
        <label className="ch-slider">
          <input
            type="range"
            aria-label={t({ en: "Year", ja: "年" })}
            min={FIRST}
            max={LAST}
            value={year}
            onChange={(e) => {
              setPlaying(false);
              setYear(Number(e.target.value));
            }}
          />
        </label>
      </div>
      <div className="ch-chips" role="group" aria-label={t({ en: "Jump to an event", ja: "出来事へ移動" })}>
        {EVENTS.map((e) => (
          <button
            key={e.year}
            type="button"
            className={e.year === event.year ? "ch-chip active" : "ch-chip"}
            onClick={() => {
              setPlaying(false);
              setYear(e.year);
            }}
          >
            {e.year}
          </button>
        ))}
      </div>
    </div>
  );
}
