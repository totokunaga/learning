import { describe, expect, it } from "vitest";
import { EVENTS, MAX_WAIT, MINUTES, OFFLINE, busiest, clockLabel, droppedCount, tumble } from "./windows";

const counts = (clock: "event" | "processing", wait: number) => tumble(EVENTS, clock, wait).map((w) => w.counted.length);

describe("the event table", () => {
  it("has the phone's offline events arrive together after it reconnects", () => {
    const late = EVENTS.filter((e) => e.source === "phone" && e.at >= OFFLINE.from && e.at < OFFLINE.to);
    expect(late).toHaveLength(8);
    for (const e of late) expect(e.received).toBeGreaterThanOrEqual(OFFLINE.to);
  });

  it("never receives an event before it happens", () => {
    for (const e of EVENTS) expect(e.received).toBeGreaterThan(e.at);
  });
});

describe("tumble", () => {
  it("by processing time, piles the phone's minutes of activity into 10:07 as a false spike", () => {
    expect(counts("processing", 0)).toEqual([5, 5, 3, 3, 3, 3, 3, 11, 5, 5]);
    expect(clockLabel(busiest(tumble(EVENTS, "processing", 0)).minute)).toBe("10:07");
  });

  it("by processing time, never drops anything, because each event goes in the minute it arrived", () => {
    expect(droppedCount(tumble(EVENTS, "processing", 0))).toBe(0);
  });

  it("by event time with no waiting, drops every late phone event", () => {
    expect(counts("event", 0)).toEqual([5, 5, 3, 3, 3, 3, 3, 3, 5, 5]);
    expect(droppedCount(tumble(EVENTS, "event", 0))).toBe(8);
  });

  it("drops fewer late events the longer the job waits, and none after 5 minutes", () => {
    const drops = Array.from({ length: MAX_WAIT + 1 }, (_, w) => droppedCount(tumble(EVENTS, "event", w)));
    expect(drops).toEqual([8, 8, 6, 4, 2, 0, 0]);
    expect(counts("event", 5)).toEqual([5, 5, 5, 5, 5, 5, 3, 3, 5, 5]);
  });

  it("publishes each event-time count later by exactly the wait", () => {
    const ws = tumble(EVENTS, "event", 3);
    ws.forEach((w, m) => expect(w.publishedAt).toBe((m + 1 + 3) * 60));
  });

  it("puts every event in exactly one window, counted or dropped", () => {
    for (const clock of ["event", "processing"] as const)
      for (let w = 0; w <= MAX_WAIT; w++) {
        const ws = tumble(EVENTS, clock, w);
        expect(ws).toHaveLength(MINUTES);
        const ids = ws.flatMap((x) => [...x.counted, ...x.dropped].map((e) => e.id));
        expect(new Set(ids).size).toBe(EVENTS.length);
        expect(ids).toHaveLength(EVENTS.length);
      }
  });
});
