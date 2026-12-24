/**
 * Ten minutes of app events, counted in 1-minute tumbling windows by either clock.
 * Times are seconds after 10:00:00.
 */

export type Source = "web" | "phone";

export type StreamEvent = {
  readonly id: number;
  readonly source: Source;
  /** Event time: when the user did it, by the device's clock. */
  readonly at: number;
  /** Processing time: when the stream job received it. */
  readonly received: number;
};

export type Clock = "event" | "processing";

export const MINUTES = 10;
const MIN = 60;
/** The phone loses its connection at 10:02:00 and gets it back at 10:07:20. */
export const OFFLINE = { from: 2 * MIN, to: 7 * MIN + 20 } as const;
/** The longest wait the student can choose, in minutes. */
export const MAX_WAIT = 6;

/** Seconds into each minute when the web app sends an event. Each arrives 2 s later. */
const WEB = [8, 27, 46];
/** Seconds into each minute when the phone app records an event, in the minutes its user has the app open. */
const PHONE = [15, 40];
const PHONE_MINUTES = [0, 1, 2, 3, 4, 5, 8, 9];

function build(): StreamEvent[] {
  const raw: Omit<StreamEvent, "id">[] = [];
  for (let m = 0; m < MINUTES; m++) for (const s of WEB) raw.push({ source: "web", at: m * MIN + s, received: m * MIN + s + 2 });
  let queued = 0;
  for (const m of PHONE_MINUTES)
    for (const s of PHONE) {
      const at = m * MIN + s;
      // While offline, the phone keeps its events and sends them one per second once it reconnects.
      const received = at >= OFFLINE.from && at < OFFLINE.to ? OFFLINE.to + queued++ : at + 1;
      raw.push({ source: "phone", at, received });
    }
  return raw.sort((a, b) => a.received - b.received).map((e, id) => ({ ...e, id }));
}

/** Sorted by the time the job receives them. */
export const EVENTS: readonly StreamEvent[] = build();

export type Window = {
  /** Index of the minute, 0 for 10:00. */
  readonly minute: number;
  /** Events in the window's count, in the order the job received them. */
  readonly counted: readonly StreamEvent[];
  /** Events that belong to this minute but arrived after its count was published, so the job dropped them. */
  readonly dropped: readonly StreamEvent[];
  /** When the job publishes the count, in seconds after 10:00. */
  readonly publishedAt: number;
};

/**
 * Groups events into 1-minute tumbling windows.
 * By processing time, an event goes in the minute the job received it, and each count is published as that minute ends.
 * By event time, an event goes in the minute it happened, and each count waits `waitMin` minutes for late events.
 */
export function tumble(events: readonly StreamEvent[], clock: Clock, waitMin: number): Window[] {
  const wait = clock === "event" ? waitMin * MIN : 0;
  return Array.from({ length: MINUTES }, (_, minute) => {
    const publishedAt = (minute + 1) * MIN + wait;
    const mine = events.filter((e) => Math.floor((clock === "event" ? e.at : e.received) / MIN) === minute);
    return {
      minute,
      counted: mine.filter((e) => e.received < publishedAt),
      dropped: mine.filter((e) => e.received >= publishedAt),
      publishedAt,
    };
  });
}

/** The window with the highest count. Ties go to the earliest minute. */
export const busiest = (ws: readonly Window[]) => ws.reduce((a, b) => (b.counted.length > a.counted.length ? b : a));

export const droppedCount = (ws: readonly Window[]) => ws.reduce((n, w) => n + w.dropped.length, 0);

/** "10:07" for minute 7. */
export const clockLabel = (minute: number) => `10:${String(minute).padStart(2, "0")}`;
