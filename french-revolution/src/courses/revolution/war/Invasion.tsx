import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Area, GeoMap, Label, Pin, Tinted, useGeo } from "../../../components/GeoMap";
import type { AtlasEvent } from "../../../components/EventAtlas";
import { Stage, useTicker } from "../../../components/ui";
import "../../../components/Timeline.css";
import { dayNumber, formatDate, fromDayNumber } from "../../../geo/dates";
import { NORTHEAST } from "../../../geo/views";
import type { LonLat } from "../../../geo/project";
import { ARMIES, CAMPAIGN, CAMPAIGN_EVENTS, PLACES, armyOn, kmBetween, latestEvent, type Army } from "./campaign";

const FIRST = dayNumber(CAMPAIGN.from);
const LAST = dayNumber(CAMPAIGN.to);

/** The forest ridge, traced roughly between the Aisne and the Aire. */
const ARGONNE: readonly LonLat[] = [
  [4.78, 49.47], [4.9, 49.46], [4.98, 49.33], [5.03, 49.18], [5.06, 49.0], [5.0, 48.93],
  [4.93, 48.96], [4.9, 49.1], [4.86, 49.24], [4.78, 49.38],
];

const SHORT: Record<Army["id"], Bi> = {
  allies: { en: "Brunswick", ja: "ブラウンシュヴァイク公" },
  dumouriez: { en: "Dumouriez", ja: "デュムリエ" },
  kellermann: { en: "Kellermann", ja: "ケレルマン" },
};

function Armies({ day }: { day: number }) {
  const { project, pathOf, px, width } = useGeo();
  const reduce = useReducedMotion();
  const t = useT();
  const allies = armyOn(ARMIES[0]!, day);
  // On a narrow screen the three armies end up a few pixels apart, so their names move to the legend.
  const named = width / px >= 560;
  const ev = latestEvent(CAMPAIGN_EVENTS, day);

  return (
    <g className="war-armies">
      <Area points={ARGONNE} tone="good" />
      {named && <Label at={[4.98, 48.86]} text={{ en: "Argonne forest", ja: "アルゴンヌの森" }} tone="good" size={11} />}

      {allies && (
        <Tinted tone="muted">
          <path className="war-reach" d={pathOf([allies.at, PLACES.paris], false)} strokeWidth={1.2 * px} strokeDasharray={`${3 * px} ${4 * px}`} />
          <text
            className="war-reach-text"
            x={(project(allies.at)[0] + project(PLACES.paris)[0]) / 2}
            y={(project(allies.at)[1] + project(PLACES.paris)[1]) / 2 - 8 * px}
            fontSize={11 * px}
            strokeWidth={3 * px}
            textAnchor="middle"
          >
            {t({ en: `${Math.round(kmBetween(allies.at, PLACES.paris))} km to Paris`, ja: `パリまで${Math.round(kmBetween(allies.at, PLACES.paris))}km` })}
          </text>
        </Tinted>
      )}

      {CAMPAIGN_EVENTS.map((e, i) =>
        i <= ev && i !== ev ? (
          <Tinted key={e.id} tone="warn">
            <circle className="war-event past" cx={project(e.at)[0]} cy={project(e.at)[1]} r={3.5 * px} strokeWidth={1.2 * px} />
          </Tinted>
        ) : null,
      )}
      <Pin at={PLACES.paris} label={{ en: "Paris", ja: "パリ" }} tone="text" r={4} side="right" />

      {ev >= 0 && (
        <Tinted tone="warn">
          {!reduce && (
            <motion.circle
              key={`ring-${CAMPAIGN_EVENTS[ev]!.id}`}
              className="war-ring"
              cx={project(CAMPAIGN_EVENTS[ev]!.at)[0]}
              cy={project(CAMPAIGN_EVENTS[ev]!.at)[1]}
              strokeWidth={2 * px}
              initial={{ r: 5 * px, opacity: 0.9 }}
              animate={{ r: 20 * px, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <circle className="war-event now" cx={project(CAMPAIGN_EVENTS[ev]!.at)[0]} cy={project(CAMPAIGN_EVENTS[ev]!.at)[1]} r={5 * px} strokeWidth={1.5 * px} />
        </Tinted>
      )}
      {ARMIES.map((army) => {
        const now = armyOn(army, day);
        if (!now) return null;
        const [x, y] = project(now.at);
        const tone = army.side === "allies" ? "bad" : "electron";
        return (
          <g key={army.id}>
            <Tinted tone={tone}>
              <path className="war-trail" d={pathOf(now.trail, false)} strokeWidth={2 * px} strokeDasharray={`${5 * px} ${3 * px}`} />
            </Tinted>
            <Tinted tone={tone}>
              <motion.g initial={false} animate={{ x, y }} transition={reduce ? { duration: 0 } : { type: "tween", ease: "linear", duration: 0.25 }}>
                {army.id === "kellermann" ? (
                  <circle className="war-army" r={7.5 * px} strokeWidth={1.5 * px} />
                ) : (
                  <rect className="war-army" x={-7 * px} y={-7 * px} width={14 * px} height={14 * px} rx={2 * px} strokeWidth={1.5 * px} transform={army.side === "allies" ? "rotate(45)" : undefined} />
                )}
              </motion.g>
            </Tinted>
            {named && (
            <motion.g initial={false} animate={{ x, y }} transition={reduce ? { duration: 0 } : { type: "tween", ease: "linear", duration: 0.25 }}>
              <Tinted tone={tone}>
                <text
                  className="war-army-name"
                  x={army.id === "kellermann" ? -12 * px : 12 * px}
                  y={army.id === "dumouriez" ? -10 * px : army.id === "kellermann" ? 14 * px : 0}
                  fontSize={12 * px}
                  strokeWidth={3.5 * px}
                  textAnchor={army.id === "kellermann" ? "end" : "start"}
                  dominantBaseline="middle"
                >
                  {t(SHORT[army.id])}
                </text>
              </Tinted>
            </motion.g>
            )}
          </g>
        );
      })}

    </g>
  );
}

function EventText({ event }: { event: AtlasEvent }) {
  const t = useT();
  const lang = useLang();
  return (
    <>
      <div className="war-when">
        {formatDate(event.date, lang)} · {t(event.place)}
      </div>
      <h3>{t(event.title)}</h3>
      <p>{t(event.what)}</p>
      <h4>
        <T en="Why here, why then" ja="なぜここで、なぜこのときか" />
      </h4>
      <p>{t(event.why)}</p>
    </>
  );
}

/** The frontier war of August and September 1792, scrubbed one day at a time. */
export function Invasion() {
  const t = useT();
  const lang = useLang();
  const [day, setDay] = useState(FIRST);
  const [playing, setPlaying] = useState(false);
  const ev = latestEvent(CAMPAIGN_EVENTS, day);
  const event = ev >= 0 ? CAMPAIGN_EVENTS[ev]! : null;
  const allies = armyOn(ARMIES[0]!, day);

  useTicker(playing, 280, () => {
    if (day >= LAST) return setPlaying(false);
    setDay(day + 1);
  });

  const play = () => {
    if (playing) return setPlaying(false);
    if (day >= LAST) setDay(FIRST);
    setPlaying(true);
  };

  return (
    <Stage
      title={{ en: "The invasion of 1792, day by day", ja: "1792年の侵攻を1日ずつ" }}
      hint={{
        en: "Press play or drag the slider. Watch how close the Prussians get to Paris, and what happens in Paris on the day Verdun falls.",
        ja: "再生ボタンを押すか、スライダーを動かしてください。プロイセン軍がパリにどこまで近づくか、そしてヴェルダンが落ちた日にパリで何が起きるかを見てみましょう。",
      }}
    >
      <div className="war-box">
        <div className="war-invasion">
          <div className="war-map">
            <GeoMap
              view={NORTHEAST}
              label={{ en: "Map of northeastern France in 1792 with the armies' positions", ja: "1792年のフランス北東部と各軍の位置を示す地図" }}
              layers={["rivers", "borders", "kingdom1789"]}
              credit={{
                en: "Army positions on the days they are recorded, joined by straight lines; the Argonne forest is drawn roughly",
                ja: "軍の位置は記録のある日のもので、そのあいだは直線でつないでいます。アルゴンヌの森はおおまかな範囲です",
              }}
            >
              <Armies day={day} />
            </GeoMap>
            <ul className="war-legend">
              {ARMIES.map((a) => (
                <li key={a.id} className={`war-key ${a.id}`}>
                  <i aria-hidden />
                  {t(a.name)}
                </li>
              ))}
            </ul>
          </div>

          <div className="war-side">
            <div className="war-controls">
              <button type="button" className="tl-btn tl-play" onClick={play} aria-label={t(playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" })}>
                <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
              </button>
              <div className="war-date">
                <strong>{formatDate(fromDayNumber(day), lang)}</strong>
                {allies && (
                  <span className="war-dist">
                    <T en={`Prussians ${Math.round(kmBetween(allies.at, PLACES.paris))} km from Paris`} ja={`プロイセン軍はパリから${Math.round(kmBetween(allies.at, PLACES.paris))}km`} />
                  </span>
                )}
              </div>
            </div>
            <input
              type="range"
              className="war-slider"
              min={FIRST}
              max={LAST}
              value={day}
              onChange={(e) => {
                setPlaying(false);
                setDay(Number(e.target.value));
              }}
              aria-label={t({ en: "Day", ja: "日付" })}
              aria-valuetext={formatDate(fromDayNumber(day), lang)}
            />
            <div className="war-card" aria-live="polite">
              {CAMPAIGN_EVENTS.map((e) => (
                <div key={e.id} className="war-card-body war-ghost" aria-hidden>
                  <EventText event={e} />
                </div>
              ))}
              <AnimatePresence initial={false}>
                {event && (
                  <motion.div key={event.id} className="war-card-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <EventText event={event} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
