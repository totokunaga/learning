import { useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { REPUBLICAN_MONTHS, formatDate, formatRepublican, type IsoDate } from "../../../geo/dates";
import { DECADE_DAYS, FAMOUS, MONTH_MEANINGS, dial, type Season } from "./calendar";

const SEASON_NAME: Record<Season, Bi> = {
  autumn: { en: "Autumn", ja: "秋" },
  winter: { en: "Winter", ja: "冬" },
  spring: { en: "Spring", ja: "春" },
  summer: { en: "Summer", ja: "夏" },
};
const SEASONS: readonly Season[] = ["autumn", "winter", "spring", "summer"];

const WEEKDAYS: readonly Bi[] = [
  { en: "Sunday", ja: "日曜日" },
  { en: "Monday", ja: "月曜日" },
  { en: "Tuesday", ja: "火曜日" },
  { en: "Wednesday", ja: "水曜日" },
  { en: "Thursday", ja: "木曜日" },
  { en: "Friday", ja: "金曜日" },
  { en: "Saturday", ja: "土曜日" },
];

const R = 100;
const RING = 22;

/** A slice of the ring from `a` to `b`, in fractions of a turn clockwise from the top. */
function slice(a: number, b: number, outer: number, inner: number): string {
  const p = (f: number, r: number) => {
    const t = f * 2 * Math.PI;
    return `${(r * Math.sin(t)).toFixed(2)} ${(-r * Math.cos(t)).toFixed(2)}`;
  };
  const big = b - a > 0.5 ? 1 : 0;
  return `M${p(a, outer)}A${outer} ${outer} 0 ${big} 1 ${p(b, outer)}L${p(b, inner)}A${inner} ${inner} 0 ${big} 0 ${p(a, inner)}Z`;
}

/** Pick a day and read it on the Republican calendar: a year of twelve 30-day months that began at the autumn equinox. */
export function CalendarDial() {
  const t = useT();
  const lang = useLang();
  const [date, setDate] = useState<IsoDate>("1793-01-21");
  const d = dial(date)!;
  const len = d.yearLength;
  const turn = d.dayOfYear / len + 0.5 / len;

  return (
    <Stage
      title={{ en: "The Republican calendar", ja: "共和暦" }}
      hint={{
        en: "Pick a date, or type any day from September 1792 to December 1805. Where does it fall in the year, and is it a day of rest?",
        ja: "日付を選ぶか、1792年9月から1805年12月までの好きな日を入れてください。その日は1年のどこにあり、休みの日でしょうか？",
      }}
    >
      <div className="rep-box">
        <div className="rep-cal">
          <svg className="rep-wheel" viewBox={`${-R - 26} ${-R - 26} ${2 * R + 52} ${2 * R + 52}`} role="img" aria-label={t({ en: "The Republican year as a wheel of months", ja: "共和暦の1年を月の輪で表した図" })}>
            {REPUBLICAN_MONTHS.slice(0, 12).map((m, i) => (
              <path
                key={m.en}
                className={`rep-month ${SEASONS[Math.floor(i / 3)]}${i === d.rep.month - 1 ? " on" : ""}`}
                d={slice((i * 30) / len, ((i + 1) * 30) / len, R, R - RING)}
              />
            ))}
            <path className={`rep-month extra${d.rep.month === 13 ? " on" : ""}`} d={slice(360 / len, 1, R, R - RING)} />
            {SEASONS.map((s, i) => {
              const f = ((i * 90 + 45) / len) * 2 * Math.PI;
              return (
                <text key={s} className={`rep-season ${s}`} x={(R + 15) * Math.sin(f)} y={-(R + 15) * Math.cos(f)} textAnchor="middle" dominantBaseline="middle">
                  {t(SEASON_NAME[s])}
                </text>
              );
            })}
            <motion.g initial={false} animate={{ rotate: turn * 360 }} transition={{ type: "spring", stiffness: 50, damping: 14 }}>
              <circle r={R + 4} fill="none" />
              <line className="rep-needle" x1={0} y1={0} x2={0} y2={-(R - 4)} />
              <circle className="rep-needle-tip" cy={-(R - RING / 2)} r={6} />
            </motion.g>
            <circle className="rep-hub" r={R - RING - 8} />
            <text className="rep-day" y={-14} textAnchor="middle" dominantBaseline="middle">
              {d.rep.day}
            </text>
            <text className="rep-month-name" y={14} textAnchor="middle" dominantBaseline="middle">
              {t(REPUBLICAN_MONTHS[d.rep.month - 1]!)}
            </text>
            <text className="rep-year" y={34} textAnchor="middle" dominantBaseline="middle">
              {t({ en: `Year ${d.rep.year}`, ja: `共和暦${d.rep.year}年` })}
            </text>
          </svg>

          <div className="rep-side">
            <div className="rep-pick">
              {FAMOUS.map((f) => (
                <button key={f.date} type="button" className={f.date === date ? "rep-chip on" : "rep-chip"} onClick={() => setDate(f.date)} aria-pressed={f.date === date}>
                  {t(f.title)}
                </button>
              ))}
              <label className="rep-input">
                <T en="Any day:" ja="好きな日：" />
                <input
                  type="date"
                  min="1792-09-22"
                  max="1805-12-31"
                  value={date}
                  onChange={(e) => {
                    const v = e.target.value as IsoDate;
                    if (/^\d{4}-\d{2}-\d{2}$/.test(v) && dial(v)) setDate(v);
                  }}
                />
              </label>
            </div>

            <div className="rep-read" aria-live="polite">
              <div className="rep-old">
                {t(WEEKDAYS[d.weekday]!)}, {formatDate(date, lang)}
              </div>
              <div className="rep-new">{formatRepublican(d.rep, lang)}</div>
              <p>
                {d.rep.month === 13 ? (
                  <T
                    en="A complementary day. The five or six days left over at the end of the year were public festivals, outside the months."
                    ja="補充日です。1年の終わりに余る5日か6日は、どの月にも属さない祝祭日でした。"
                  />
                ) : (
                  <T
                    en={`${REPUBLICAN_MONTHS[d.rep.month - 1]!.en} is the month of ${MONTH_MEANINGS[d.rep.month - 1]!.en}.`}
                    ja={`${REPUBLICAN_MONTHS[d.rep.month - 1]!.ja}は「${MONTH_MEANINGS[d.rep.month - 1]!.ja}」の月です。`}
                  />
                )}
              </p>
            </div>

            <ol className="rep-decade" aria-label={t({ en: "The ten days of the décade", ja: "1デカード（10日間）" })}>
              {DECADE_DAYS.map((name, i) => (
                <li key={name.en} className={`${i === 9 ? "rest" : ""}${d.decadeDay === i + 1 ? " on" : ""}`} title={t(name)}>
                  <span className="rep-decade-n">{i + 1}</span>
                  {d.decadeDay === i + 1 && <motion.span layoutId="rep-decade-dot" className="rep-decade-dot" />}
                </li>
              ))}
            </ol>
            <div className="rep-decade-name">
              {d.decadeDay ? (
                <>
                  {t(DECADE_DAYS[d.decadeDay - 1]!)}
                  {d.decadeDay === 10 && <T en=": the day of rest" ja="：休みの日" />}
                </>
              ) : (
                <T en="No décade on a complementary day" ja="補充日はデカードに入りません" />
              )}
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
