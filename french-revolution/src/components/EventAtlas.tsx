import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { T, useLang, useT, type Bi } from "../i18n";
import { formatDate, formatRepublican, toRepublican, type IsoDate } from "../geo/dates";
import { arc, arrowHead, projection, type LonLat } from "../geo/project";
import { sortByDate } from "../geo/timeline";
import type { View } from "../geo/views";
import { GeoMap, Label, Tinted, useGeo, type Layer } from "./GeoMap";
import { Timeline } from "./Timeline";
import "./EventAtlas.css";

/** One event on an atlas: where and when it happened, what happened, and why there and then. */
export type AtlasEvent = {
  id: string;
  date: IsoDate;
  at: LonLat;
  /** The place's name on the map, such as "Varennes". */
  place: Bi;
  title: Bi;
  what: Bi;
  why: Bi;
};

/**
 * A map, a timeline, and a panel that tell a sequence of events in order. The current place
 * pulses, places already visited stay faint, and a path draws from the last place to this one.
 */
export function EventAtlas({ view, label, events, layers, credit }: {
  view: View;
  label: Bi;
  events: readonly AtlasEvent[];
  layers?: readonly Layer[];
  credit?: Bi;
}) {
  const sorted = useMemo(() => sortByDate(events), [events]);
  const [index, setIndex] = useState(0);
  const { width, height } = projection(view);

  return (
    <div className="atlas">
      <div className={width / height > 1.45 ? "atlas-grid stacked" : "atlas-grid"}>
        <div className="atlas-map">
          <GeoMap view={view} label={label} layers={layers} credit={credit}>
            <Marks events={sorted} index={index} onPick={setIndex} />
          </GeoMap>
        </div>
        <Panel events={sorted} index={index} />
        <div className="atlas-timeline">
          <Timeline events={sorted} index={index} onChange={setIndex} />
        </div>
      </div>
    </div>
  );
}

function Marks({ events, index, onPick }: { events: readonly AtlasEvent[]; index: number; onPick: (i: number) => void }) {
  const { project, px, width } = useGeo();
  const reduce = useReducedMotion();
  const xy = events.map((e) => project(e.at));
  const r = 5.5 * px;
  const legs = events.map((_, i) => (i > 0 ? arc(xy[i - 1]!, xy[i]!, 0.18, r + 2 * px) : null));
  const lines = events.map((_, i) => (i > 0 ? arc(xy[i - 1]!, xy[i]!, 0.18, r + 9 * px).d : ""));
  const leg = legs[index];
  // A leg shorter than this on screen would hide under its own arrowhead, so it is not drawn.
  const drawn = (l: typeof leg) => !!l && l.length > 28 * px;
  const moved = drawn(leg);
  const now = events[index]!;
  const [x, y] = xy[index]!;

  return (
    <g className="atlas-marks">
      <Tinted tone="accent" className="atlas-trail">
        {legs.map((l, i) => i < index && drawn(l) && <path key={i} d={lines[i]} strokeWidth={1.5 * px} strokeDasharray={`${4 * px} ${3 * px}`} />)}
      </Tinted>
      {/* Later events first, so that a place already visited shows as visited. */}
      {events.map((e, i) => [e, i] as const).reverse().map(([e, i]) =>
        i === index ? null : (
          <Tinted key={e.id} tone={i < index ? "accent" : "muted"}>
            <circle
              className={i < index ? "atlas-pin past" : "atlas-pin next"}
              cx={xy[i]![0]}
              cy={xy[i]![1]}
              r={(i < index ? 3.5 : 3) * px}
              strokeWidth={1.5 * px}
              onClick={() => onPick(i)}
            />
          </Tinted>
        ),
      )}
      {moved && leg && (
        <Tinted tone="accent" className="atlas-leg">
          <motion.path
            key={`leg-${now.id}`}
            d={lines[index]}
            strokeWidth={2.5 * px}
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />
          <motion.path
            key={`head-${now.id}`}
            d={arrowHead(leg.end, leg.angle, 10 * px)}
            className="atlas-head"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.2 }}
          />
        </Tinted>
      )}
      <Tinted tone="accent">
        {reduce ? (
          <circle className="atlas-ring" cx={x} cy={y} r={r * 2.2} strokeWidth={1.5 * px} />
        ) : (
          <motion.circle
            key={`pulse-${now.id}`}
            className="atlas-ring"
            cx={x}
            cy={y}
            strokeWidth={2 * px}
            initial={{ r, opacity: 0.8 }}
            animate={{ r: r * 3.2, opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: moved ? 0.8 : 0 }}
          />
        )}
        <motion.circle
          key={`pin-${now.id}`}
          className="atlas-pin now"
          cx={x}
          cy={y}
          r={r}
          strokeWidth={2 * px}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 18, delay: moved ? 0.7 : 0 }}
        />
      </Tinted>
      <Label at={now.at} text={now.place} size={13} anchor={x > width * 0.78 ? "end" : "start"} dx={x > width * 0.78 ? -12 : 12} weight={700} />
    </g>
  );
}

function Panel({ events, index }: { events: readonly AtlasEvent[]; index: number }) {
  const now = events[index]!;
  return (
    <div className="atlas-panel" aria-live="polite">
      {events.map((e) => (
        <div key={e.id} className="atlas-card atlas-ghost" aria-hidden>
          <Card event={e} />
        </div>
      ))}
      <AnimatePresence initial={false}>
        <motion.div
          key={now.id}
          className="atlas-card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card event={now} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Card({ event }: { event: AtlasEvent }) {
  const t = useT();
  const lang = useLang();
  const rep = toRepublican(event.date);
  return (
    <>
      <div className="atlas-when">
        {formatDate(event.date, lang)}
        {rep && <span className="atlas-rep">{formatRepublican(rep, lang)}</span>}
      </div>
      <h3 className="atlas-title">{t(event.title)}</h3>
      <div className="atlas-place">{t(event.place)}</div>
      <h4 className="atlas-head-what">
        <T en="What happened" ja="何が起きたか" />
      </h4>
      <p>{t(event.what)}</p>
      <h4 className="atlas-head-why">
        <T en="Why here, why then" ja="なぜここで、なぜこのときか" />
      </h4>
      <p>{t(event.why)}</p>
    </>
  );
}
