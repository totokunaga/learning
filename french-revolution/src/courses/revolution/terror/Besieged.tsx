import { useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { GeoMap, Pin, Tinted, useGeo, type Tone } from "../../../components/GeoMap";
import { Stage, useTicker } from "../../../components/ui";
import "../../../components/Timeline.css";
import { dayNumber, formatDate, formatRepublican, fromDayNumber, toRepublican } from "../../../geo/dates";
import { FRANCE } from "../../../geo/views";
import { REVOLTS, SPAN, activeOn, newestOn, type Front } from "./revolts";

const FIRST = dayNumber(SPAN.from);
const LAST = dayNumber(SPAN.to);

export const FRONT_TONE: Record<Front, Tone> = { federalist: "warn", vendee: "bad", foreign: "accent-2" };
export const FRONT_NAME: Record<Front, Bi> = {
  federalist: { en: "Federalist revolt", ja: "フェデラリストの反乱" },
  vendee: { en: "War in the Vendée", ja: "ヴァンデ戦争" },
  foreign: { en: "Foreign armies on French soil", ja: "フランス領内の外国軍" },
};

function Fronts({ day }: { day: number }) {
  const { data } = useGeo();
  const active = new Set(activeOn(REVOLTS, day).map((r) => r.id));
  return (
    <g>
      {REVOLTS.map((r) => (
        <Tinted key={r.id} tone={FRONT_TONE[r.front]}>
          {r.depts.map((code) => {
            const dept = data.departments.find((d) => d.code === code);
            return dept ? (
              <motion.path
                key={code}
                className="ter-front"
                d={dept.d}
                initial={false}
                animate={{ opacity: active.has(r.id) ? 1 : 0 }}
                transition={{ duration: 0.5 }}
              />
            ) : null;
          })}
        </Tinted>
      ))}
      {REVOLTS.filter((r) => active.has(r.id) && r.id !== "toulon-british").map((r) => (
        <Pin key={r.id} at={r.at} label={r.name} tone={FRONT_TONE[r.front]} r={4} />
      ))}
      {active.has("toulon-british") && <Pin at={REVOLTS.find((r) => r.id === "toulon-british")!.at} label={{ en: "Toulon", ja: "トゥーロン" }} tone="accent-2" r={4} />}
      <Pin at={[2.3522, 48.8566]} label={{ en: "Paris", ja: "パリ" }} tone="text" r={4} />
    </g>
  );
}

/** France between the purge of the Girondins and Thermidor: where the Convention was fighting inside its own borders. */
export function Besieged() {
  const t = useT();
  const lang = useLang();
  const [day, setDay] = useState(dayNumber("1793-09-01"));
  const [playing, setPlaying] = useState(false);
  const iso = fromDayNumber(day);
  const rep = toRepublican(iso);
  const active = activeOn(REVOLTS, day);
  const [picked, setPicked] = useState<string | null>(null);
  const shown = REVOLTS.find((r) => r.id === picked) ?? newestOn(REVOLTS, day);

  useTicker(playing, 140, () => {
    if (day >= LAST) return setPlaying(false);
    setPicked(null);
    setDay(Math.min(LAST, day + 3));
  });

  const play = () => {
    if (playing) return setPlaying(false);
    if (day >= LAST) setDay(FIRST);
    setPlaying(true);
  };

  return (
    <Stage
      title={{ en: "A republic at war with itself, 1793 to 1794", ja: "自分自身と戦う共和国（1793〜1794年）" }}
      hint={{
        en: "Press play, or drag the slider from June 1793. When were the most fronts open at once? Which had closed by the spring of 1794?",
        ja: "再生ボタンを押すか、1793年6月からスライダーを動かしてください。いちばん多くの戦線が同時に開いていたのはいつでしょう？1794年の春までに閉じたのはどれでしょう？",
      }}
    >
      <div className="ter-box">
        <div className="ter-besieged">
          <div className="ter-map">
            <GeoMap
              view={FRANCE}
              label={{ en: "Map of France showing revolts and invasions in 1793 and 1794", ja: "1793〜1794年の反乱と侵攻を示すフランスの地図" }}
              layers={["rivers", "borders"]}
              credit={{
                en: "A tinted department had fighting or rebel rule in part of it, not all",
                ja: "色のついた県は、その一部で戦いや反乱者の支配があったことを示し、県全体ではありません",
              }}
            >
              <Fronts day={day} />
            </GeoMap>
            <ul className="ter-legend">
              {(Object.keys(FRONT_NAME) as Front[]).map((f) => (
                <li key={f} className={`ter-key ${f}`}>
                  <i aria-hidden />
                  {t(FRONT_NAME[f])}
                </li>
              ))}
            </ul>
          </div>
          <div className="ter-side">
            <div className="ter-controls">
              <button type="button" className="tl-btn tl-play" onClick={play} aria-label={t(playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" })}>
                <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
              </button>
              <div className="ter-date">
                <strong>{formatDate(iso, lang)}</strong>
                {rep && <span>{formatRepublican(rep, lang)}</span>}
              </div>
            </div>
            <input
              type="range"
              className="ter-slider"
              min={FIRST}
              max={LAST}
              value={day}
              onChange={(e) => {
                setPlaying(false);
                setPicked(null);
                setDay(Number(e.target.value));
              }}
              aria-label={t({ en: "Day", ja: "日付" })}
              aria-valuetext={formatDate(iso, lang)}
            />
            <div className="ter-count" aria-live="polite">
              <T en={`Fronts open on this day: ${active.length}`} ja={`この日に開いていた戦線：${active.length}`} />
            </div>
            <ul className="ter-fronts">
              {REVOLTS.map((r) => {
                const state = dayNumber(r.from) > day ? "later" : dayNumber(r.to) <= day ? "over" : "now";
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      className={`ter-front-row ${r.front} ${state}${r.id === shown?.id ? " shown" : ""}`}
                      onClick={() => setPicked(r.id)}
                      aria-pressed={r.id === shown?.id}
                    >
                      <i aria-hidden />
                      <span className="ter-front-name">{t(r.name)}</span>
                      <span className="ter-state">
                        {state === "now" ? t({ en: "under way", ja: "進行中" }) : state === "over" ? t({ en: "over", ja: "終了" }) : t({ en: "not yet", ja: "まだ" })}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="ter-front-card">
              {REVOLTS.map((r) => (
                <p key={r.id} className="ter-ghost" aria-hidden>
                  <strong>{t(r.name)}</strong> {t(r.what)}
                </p>
              ))}
              {shown && (
                <motion.p key={shown.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                  <strong>{t(shown.name)}</strong> {t(shown.what)}
                </motion.p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}

