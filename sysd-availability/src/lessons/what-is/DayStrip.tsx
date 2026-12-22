import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { dayWith, HOURS, outcomes, servedShare, toggle, upHours, uptime, visits, VISITS_PER_HOUR, type Day } from "./day";
import { useNarrow } from "./useNarrow";

const SHOPPERS = visits(VISITS_PER_HOUR);
const START = dayWith([3]);

/** One simulated day plays in 18 real seconds. */
const HOURS_PER_TICK = 24 / (18000 / 40);
const TICK_MS = 40;
/** A shopper's dot falls for this many simulated hours before it reaches the site, then reacts for as long. */
const FALL = 0.7;
const REACT = 0.9;

/** How the day is drawn: one row of 24 hours, or two rows of 12 on a phone. Units are SVG pixels. */
type Geometry = { perRow: number; cell: number; drop: number; cellH: number; rowH: number; ticks: readonly number[] };

const WIDE: Geometry = { perRow: 24, cell: 30, drop: 120, cellH: 46, rowH: 214, ticks: [0, 6, 12, 18, 24] };
const NARROW: Geometry = { perRow: 12, cell: 28, drop: 74, cellH: 38, rowH: 160, ticks: [0, 3, 6, 9, 12] };

/** Where a moment of the day sits: `x` along its row and `top`, the y of that row's hour cells. */
function place(g: Geometry, at: number) {
  const row = Math.min(Math.floor(at / g.perRow), HOURS / g.perRow - 1);
  return { x: (at - row * g.perRow) * g.cell, top: row * g.rowH + g.drop };
}

const pct = (a: number) => `${(a * 100).toFixed(1)}%`;
const clockText = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;
const hourName = (h: number): Bi => ({ en: `${h}:00 to ${h + 1}:00`, ja: `${h}時から${h + 1}時` });

function dot(g: Geometry, at: number, served: boolean, clock: number) {
  const { x, top } = place(g, at);
  const t = clock - at;
  if (t < -FALL || t > REACT) return null;
  if (t < 0) {
    const p = 1 + t / FALL;
    return { x, y: top - g.drop + 10 + p * p * (g.drop - 16), opacity: 1, kind: "falling" as const };
  }
  const p = t / REACT;
  return served
    ? { x, y: top - 6 + p * 26, opacity: 1 - p, kind: "served" as const }
    : { x: x - p * 22, y: top - 6 - Math.sin(p * Math.PI * 0.9) * g.drop * 0.55 - p * 16, opacity: 1 - p * p, kind: "refused" as const };
}

function caption(day: Day, turnedAway: number): Bi {
  const down = HOURS - upHours(day);
  if (down === 0)
    return {
      en: "The site is up all day, so every shopper is served. Click an hour to break the site for that hour.",
      ja: "サイトは1日中動いているので、すべての買い物客がお店を使えます。どこかの1時間をクリックして、その時間だけサイトを止めてみましょう。",
    };
  if (down === HOURS)
    return {
      en: "The site is down all day. Nobody can shop, so both numbers are 0%.",
      ja: "サイトは1日中止まっています。だれも買い物できないので、どちらの数字も0%です。",
    };
  return {
    en: `The site is down for ${down} ${down === 1 ? "hour" : "hours"}, so it is up ${pct(uptime(day))} of the day. ${down === 1 ? "That hour" : "Those hours"} turned away ${turnedAway} of ${SHOPPERS.length} shoppers.`,
    ja: `サイトは${down}時間止まっているので、1日のうち${pct(uptime(day))}の時間は動いています。止まっていた時間に、${SHOPPERS.length}人のうち${turnedAway}人の買い物客が使えずに帰りました。`,
  };
}

export function DayStrip() {
  const t = useT();
  const reduce = useReducedMotion();
  const g = useNarrow() ? NARROW : WIDE;
  const rows = HOURS / g.perRow;
  const [day, setDay] = useState<Day>(START);
  const [clock, setClock] = useState(9.5);
  const [running, setRunning] = useState(!reduce);
  useTicker(running, TICK_MS, () => setClock((c) => (c + HOURS_PER_TICK) % HOURS));

  const results = useMemo(() => outcomes(day, SHOPPERS), [day]);
  const turnedAway = results.filter((o) => !o.served).length;
  const soFar = results.filter((o) => o.visit.at <= clock);
  const dots = results.flatMap((o) => {
    const d = dot(g, o.visit.at, o.served, clock);
    return d ? [{ id: o.visit.id, ...d }] : [];
  });

  const flip = (h: number) => setDay((d) => toggle(d, h));
  const meters: readonly { key: string; label: Bi; detail: Bi; value: number }[] = [
    {
      key: "time",
      label: { en: "Time up", ja: "動いていた時間" },
      detail: { en: `${upHours(day)} of ${HOURS} hours`, ja: `${HOURS}時間のうち${upHours(day)}時間` },
      value: uptime(day),
    },
    {
      key: "served",
      label: { en: "Shoppers served", ja: "使えた買い物客" },
      detail: {
        en: `${SHOPPERS.length - turnedAway} of ${SHOPPERS.length} shoppers`,
        ja: `${SHOPPERS.length}人のうち${SHOPPERS.length - turnedAway}人`,
      },
      value: servedShare(results),
    },
  ];

  return (
    <>
      <svg
        viewBox={`-8 0 ${g.perRow * g.cell + 16} ${rows * g.rowH}`}
        className={rows > 1 ? "wi-day narrow" : "wi-day"}
        role="group"
        aria-label={t({ en: "One day of the shop website, hour by hour", ja: "お店のサイトの1日。1時間ごと" })}
      >
        {Array.from({ length: rows }, (_, r) =>
          g.ticks.map((tick) => (
            <text
              key={`${r}-${tick}`}
              x={tick * g.cell}
              y={r * g.rowH + g.drop + g.cellH + 30}
              className="wi-axis"
              textAnchor={tick === 0 ? "start" : tick === g.perRow ? "end" : "middle"}
            >
              {`${tick + r * g.perRow}:00`}
            </text>
          )),
        )}
        {day.map((s, h) => {
          const { x, top } = place(g, h);
          return (
            <motion.g
              key={h}
              role="button"
              tabIndex={0}
              aria-pressed={s === "down"}
              aria-label={t({
                en: `${hourName(h).en}, ${s === "up" ? "up" : "down"}, ${VISITS_PER_HOUR[h]} shoppers`,
                ja: `${hourName(h).ja}、${s === "up" ? "動いている" : "止まっている"}、買い物客${VISITS_PER_HOUR[h]}人`,
              })}
              className={`wi-hour ${s}`}
              onClick={() => flip(h)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  flip(h);
                }
              }}
              whileTap={{ scale: 0.92 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              <rect x={x + 1} y={top} width={g.cell - 2} height={g.cellH} rx={5} />
              <text x={x + g.cell / 2} y={top + g.cellH / 2 + 5} textAnchor="middle" className="wi-hour-mark" aria-hidden>
                {s === "up" ? "✓" : "✕"}
              </text>
              <rect x={x + 6} y={top + g.cellH + 4} width={g.cell - 12} height={Math.max(1, VISITS_PER_HOUR[h]! * 0.55)} className="wi-traffic" aria-hidden />
            </motion.g>
          );
        })}
        {(() => {
          const { x, top } = place(g, clock);
          return <line x1={x} x2={x} y1={top - g.drop + 4} y2={top + g.cellH + 2} className="wi-playhead" />;
        })()}
        <g aria-hidden>
          {dots.map((d) => (
            <circle key={d.id} cx={d.x} cy={d.y} r={4.5} opacity={d.opacity} className={`wi-dot ${d.kind}`} />
          ))}
        </g>
      </svg>
      <div className="wi-legend">
        <span>
          <i className="wi-swatch traffic" /> <T en="shoppers per hour" ja="1時間あたりの買い物客の数" />
        </span>
        <span>
          <i className="wi-swatch arriving" /> <T en="shopper arriving" ja="やって来る買い物客" />
        </span>
        <span>
          <i className="wi-swatch served" /> <T en="served" ja="使えた" />
        </span>
        <span>
          <i className="wi-swatch refused" /> <T en="turned away" ja="使えずに帰った" />
        </span>
      </div>

      <div className="wi-meters">
        {meters.map((m) => (
          <div key={m.key} className="wi-meter">
            <div className="wi-meter-head">
              <b>{t(m.label)}</b>
              <span className="wi-meter-value" data-testid={`wi-${m.key}`}>
                {pct(m.value)}
              </span>
            </div>
            <div className="wi-meter-track">
              <motion.div className={`wi-meter-fill ${m.key}`} initial={false} animate={{ width: `${m.value * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
            </div>
            <div className="wi-meter-detail">{t(m.detail)}</div>
          </div>
        ))}
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRunning((r) => !r)}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play the day" ja="1日を再生する" />}
        </button>
        <button type="button" className="btn" onClick={() => setDay(START)}>
          <T en="Reset to one hour down at 3:00" ja="3時の1時間だけ止まった状態にもどす" />
        </button>
        <span className="wi-clock mono" aria-hidden>
          🕒 {clockText(clock)}
        </span>
        <span className="wi-sofar">
          <T
            en={`So far today: ${soFar.filter((o) => o.served).length} served, ${soFar.filter((o) => !o.served).length} turned away`}
            ja={`今日ここまで: 使えた ${soFar.filter((o) => o.served).length}人、帰った ${soFar.filter((o) => !o.served).length}人`}
          />
        </span>
      </div>
      <p className="wi-caption" aria-live="polite">
        {t(caption(day, turnedAway))}
      </p>
    </>
  );
}
