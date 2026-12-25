import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { T, useLang, useT, type Bi } from "../i18n";
import { formatDate, formatShort, type IsoDate } from "../geo/dates";
import { fractionOf, lanes, nearest, spanOf, ticks } from "../geo/timeline";
import { useTicker } from "./ui";
import "./Timeline.css";

export type TimelineEvent = { id: string; date: IsoDate; title: Bi };

const DOT_GAP = 14;
const LANE = 14;

/**
 * A time axis with one dot per event, placed in proportion to real time. Drag along it, click a
 * dot, use the arrow keys, or press play. `events` must be in date order (see `sortByDate`).
 */
export function Timeline({ events, index, onChange, ms = 4000 }: {
  events: readonly TimelineEvent[];
  index: number;
  onChange: (index: number) => void;
  /** How long play stays on each event, in milliseconds. */
  ms?: number;
}) {
  const t = useT();
  const lang = useLang();
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [playing, setPlaying] = useState(false);
  const last = events.length - 1;
  const current = events[index]!;

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => el.clientWidth && setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const span = useMemo(() => spanOf(events.map((e) => e.date)), [events]);
  const at = useMemo(() => events.map((e) => fractionOf(span, e.date)), [events, span]);
  const lane = useMemo(() => lanes(at.map((f) => f * width), DOT_GAP), [at, width]);
  const marks = useMemo(() => ticks(span, Math.max(2, Math.floor(width / (lang === "ja" ? 84 : 70)))), [span, width, lang]);
  const depth = Math.max(0, ...lane);

  const go = (i: number) => onChange(Math.max(0, Math.min(last, i)));
  const stop = () => setPlaying(false);

  useTicker(playing, ms, () => {
    go(index + 1);
    if (index + 1 >= last) stop();
  });

  const togglePlay = () => {
    if (playing) return stop();
    if (index >= last) go(0);
    setPlaying(true);
  };

  const pick = (e: PointerEvent<HTMLDivElement>, useLane: boolean) => {
    const r = track.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top - 12;
    if (!useLane) return go(nearest(at.map((f) => f * r.width), x));
    let best = 0;
    at.forEach((f, i) => {
      const d = Math.hypot(f * r.width - x, lane[i]! * LANE - y);
      if (d < Math.hypot(at[best]! * r.width - x, lane[best]! * LANE - y)) best = i;
    });
    go(best);
  };

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (e.key in step) go(index + step[e.key]!);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else return;
    e.preventDefault();
    stop();
  };

  const dateLabel = formatDate(current.date, lang);
  const pct = (f: number) => `${(f * 100).toFixed(3)}%`;

  return (
    <div className="tl">
      <div className="tl-bar">
        <button type="button" className="tl-btn" onClick={() => (stop(), go(index - 1))} disabled={index === 0} aria-label={t({ en: "Previous event", ja: "前のできごと" })}>
          <span aria-hidden>◀</span>
        </button>
        <button type="button" className="tl-btn tl-play" onClick={togglePlay} aria-label={t(playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" })}>
          <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
        </button>
        <button type="button" className="tl-btn" onClick={() => (stop(), go(index + 1))} disabled={index === last} aria-label={t({ en: "Next event", ja: "次のできごと" })}>
          <span aria-hidden>▶</span>
        </button>
        <span className="tl-date">{dateLabel}</span>
        <span className="tl-count">
          <T en={`${index + 1} of ${events.length}`} ja={`${events.length}件中${index + 1}件目`} />
        </span>
      </div>
      <div
        ref={track}
        className="tl-track"
        style={{ height: 24 + depth * LANE }}
        role="slider"
        tabIndex={0}
        aria-label={t({ en: "Timeline", ja: "年表" })}
        aria-valuemin={1}
        aria-valuemax={events.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${dateLabel}: ${t(current.title)}`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          stop();
          pick(e, true);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pick(e, false)}
      >
        <div className="tl-line" />
        <div className="tl-done" style={{ width: pct(at[index]!) }} />
        {events.map((e, i) => (
          <span
            key={e.id}
            className={`tl-dot ${i < index ? "past" : i === index ? "now" : "next"}`}
            style={{ left: pct(at[i]!), top: 12 + lane[i]! * LANE }}
            title={`${formatDate(e.date, lang)}: ${t(e.title)}`}
          />
        ))}
        <span className="tl-thumb" style={{ left: pct(at[index]!), top: 12 + lane[index]! * LANE }} />
      </div>
      <div className="tl-ticks" aria-hidden>
        {marks.map((m) => (
          <span key={m.date} className={m.at < 0.07 ? "start" : m.at > 0.93 ? "end" : ""} style={{ left: pct(m.at) }}>
            {formatShort(m.date, m.unit, lang)}
          </span>
        ))}
      </div>
    </div>
  );
}
