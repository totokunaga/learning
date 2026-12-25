import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { GeoMap, Label, Tinted, useGeo, type Tone } from "../../../components/GeoMap";
import { Stage, useTicker } from "../../../components/ui";
import { formatDate } from "../../../geo/dates";
import { arc, arrowHead, type LonLat } from "../../../geo/project";
import { PARIS } from "../../../geo/views";
import { clockText, hands, isNight, labelBox, overlaps, type Hour, type Move } from "./day";
import "../../../components/Timeline.css";
import "./ParisDay.css";

/** A place drawn on every step. `side` puts its name left, right, or below the dot; by default it goes where there is more room. */
export type Landmark = { at: LonLat; name: Bi; side?: "left" | "right" | "below" };

const TONE: Record<Move["side"], Tone> = { attack: "bad", defend: "electron", neutral: "warn" };

function Marks({ hours, index, landmarks }: { hours: readonly Hour[]; index: number; landmarks: readonly Landmark[] }) {
  const { project, px, width } = useGeo();
  const t = useT();
  const reduce = useReducedMotion();
  const now = hours[index]!;
  const [x, y] = project(now.where);
  const nowAnchor = x < width * 0.25 ? "start" : x > width * 0.75 ? "end" : "middle";
  // The current place's name, in screen pixels, so that landmark names under it can step aside.
  const nowBox = labelBox(t(now.place), 13, x / px, y / px - 17, nowAnchor);

  return (
    <g>
      {landmarks.map((l) => {
        const [lx, ly] = project(l.at);
        const side = l.side ?? (lx > width * 0.7 ? "left" : "right");
        const anchor = side === "below" ? "middle" : side === "left" ? "end" : "start";
        const box = labelBox(t(l.name), 10.5, lx / px + (side === "below" ? 0 : side === "left" ? -6 : 6), ly / px + (side === "below" ? 11 : 0), anchor);
        const here = (l.at[0] === now.where[0] && l.at[1] === now.where[1]) || overlaps(box, nowBox);
        return (
          <g key={l.name.en}>
            <Tinted tone="muted">
              <circle className="pday-landmark" cx={lx} cy={ly} r={3 * px} strokeWidth={1.2 * px} />
            </Tinted>
            {!here && (
              <Label
                at={l.at}
                text={l.name}
                tone="muted"
                size={10.5}
                anchor={anchor}
                dx={side === "below" ? 0 : side === "left" ? -6 : 6}
                dy={side === "below" ? 11 : 0}
                weight={500}
              />
            )}
          </g>
        );
      })}
      {now.moves.map((m, i) => {
        const a = project(m.from);
        const b = project(m.to);
        const line = arc(a, b, 0.15, 12 * px);
        const head = arc(a, b, 0.15, 5 * px);
        if (line.length < 24 * px) return null;
        return (
          <Tinted key={`${now.id}-${i}`} tone={TONE[m.side]} className="pday-move">
            <motion.path
              d={line.d}
              strokeWidth={3 * px}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: i * 0.25, ease: "easeInOut" }}
            />
            <motion.path
              className="pday-head"
              d={arrowHead(head.end, head.angle, 11 * px)}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95 + i * 0.25, duration: 0.2 }}
            />
          </Tinted>
        );
      })}
      <Tinted tone="accent">
        {!reduce && (
          <motion.circle
            key={`ring-${now.id}`}
            className="pday-ring"
            cx={x}
            cy={y}
            strokeWidth={2 * px}
            initial={{ r: 5 * px, opacity: 0.9 }}
            animate={{ r: 22 * px, opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <circle className="pday-now" cx={x} cy={y} r={6 * px} strokeWidth={2 * px} />
      </Tinted>
      <Label at={now.where} text={now.place} size={13} weight={700} anchor={nowAnchor} dy={-17} />
    </g>
  );
}

function ClockFace({ hours, index }: { hours: readonly Hour[]; index: number }) {
  const { hour, minute } = hands(hours[0]!.at, hours[index]!.at);
  const night = isNight(hours[index]!.at);
  const spring = { type: "spring", stiffness: 60, damping: 16 } as const;
  return (
    <div className={night ? "pday-clock night" : "pday-clock"} aria-hidden>
      <svg viewBox="-50 -50 100 100">
        <circle className="pday-dial" r={46} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} className="pday-tick" x1={0} y1={-40} x2={0} y2={i % 3 === 0 ? -33 : -36} transform={`rotate(${i * 30})`} />
        ))}
        {/* Each hand sits in a group centred on the pivot, so that it turns about the pivot. */}
        <motion.g initial={false} animate={{ rotate: hour }} transition={spring}>
          <circle r={40} fill="none" />
          <line className="pday-hand hour" x1={0} y1={4} x2={0} y2={-22} />
        </motion.g>
        <motion.g initial={false} animate={{ rotate: minute }} transition={spring}>
          <circle r={40} fill="none" />
          <line className="pday-hand minute" x1={0} y1={6} x2={0} y2={-34} />
        </motion.g>
        <circle className="pday-pivot" r={3} />
      </svg>
    </div>
  );
}

function Card({ hour }: { hour: Hour }) {
  const t = useT();
  const lang = useLang();
  return (
    <>
      <div className="pday-when">
        {formatDate(hour.at.date, lang)}
        <span>
          {hour.exact ? clockText(hour.at) : t({ en: `about ${clockText(hour.at)}`, ja: `${clockText(hour.at)}ごろ` })}
        </span>
      </div>
      <h3>{t(hour.title)}</h3>
      <div className="pday-place">{t(hour.place)}</div>
      <p>{t(hour.what)}</p>
    </>
  );
}

/** A day in Paris told step by step: a map with arrows for who moved where, a clock, and what happened. */
export function ParisDay({ title, hint, label, hours, landmarks, legend, credit }: {
  title: Bi;
  hint: Bi;
  label: Bi;
  hours: readonly Hour[];
  landmarks: readonly Landmark[];
  /** What each arrow color stands for on this day. */
  legend: Readonly<Record<Move["side"], Bi>>;
  credit?: Bi;
}) {
  const t = useT();
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = hours.length - 1;
  const now = hours[index]!;

  useTicker(playing, 4200, () => {
    if (index >= last) return setPlaying(false);
    setIndex(index + 1);
  });

  const go = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };
  const play = () => {
    if (playing) return setPlaying(false);
    if (index >= last) setIndex(0);
    setPlaying(true);
  };

  return (
    <Stage title={title} hint={hint}>
      <div className="pday">
        <div className="pday-grid">
          <div className="pday-map">
            <GeoMap view={PARIS} label={label} credit={credit}>
              <Marks hours={hours} index={index} landmarks={landmarks} />
            </GeoMap>
            <ul className="pday-legend">
              {(Object.keys(legend) as Move["side"][]).map((side) => (
                <li key={side} className={`pday-key ${side}`}>
                  <i aria-hidden />
                  {t(legend[side])}
                </li>
              ))}
            </ul>
          </div>
          <div className="pday-side">
            <div className="pday-top">
              <ClockFace hours={hours} index={index} />
              <div className="pday-bar">
                <button type="button" className="tl-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t({ en: "Previous step", ja: "前の場面" })}>
                  <span aria-hidden>◀</span>
                </button>
                <button type="button" className="tl-btn tl-play" onClick={play} aria-label={t(playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" })}>
                  <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
                </button>
                <button type="button" className="tl-btn" onClick={() => go(index + 1)} disabled={index === last} aria-label={t({ en: "Next step", ja: "次の場面" })}>
                  <span aria-hidden>▶</span>
                </button>
                <span className="pday-count">
                  <T en={`${index + 1} of ${hours.length}`} ja={`${hours.length}場面中${index + 1}`} />
                </span>
              </div>
            </div>
            <ol className="pday-steps" aria-label={t({ en: "Steps", ja: "場面" })}>
              {hours.map((h, i) => (
                <li key={h.id}>
                  <button
                    type="button"
                    className={i === index ? "now" : i < index ? "past" : ""}
                    onClick={() => go(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`${formatDate(h.at.date, lang)} ${clockText(h.at)}: ${t(h.title)}`}
                  >
                    {clockText(h.at)}
                  </button>
                </li>
              ))}
            </ol>
            <div className="pday-card" aria-live="polite">
              {hours.map((h) => (
                <div key={h.id} className="pday-card-body pday-ghost" aria-hidden>
                  <Card hour={h} />
                </div>
              ))}
              <AnimatePresence initial={false}>
                <motion.div key={now.id} className="pday-card-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <Card hour={now} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
