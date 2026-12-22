import { describe, expect, it } from "vitest";
import { ARTICLES, articlesEchoing, THINKERS } from "./declaration";
import { END, EVENTS, REGIMES, regimeAt, START, lastEventAt, ym } from "./regimes";
import { DEPUTIES, ESTATES, HALL, PEOPLE, PRESETS, seats, tally, TOTAL } from "./vote";

describe("the Estates-General vote", () => {
  it("gives the Third Estate about as many deputies as the other two together", () => {
    expect(DEPUTIES.third).toBeGreaterThan(DEPUTIES.clergy + DEPUTIES.nobles);
    expect(DEPUTIES.third / TOTAL).toBeLessThan(0.52);
  });

  it("shows the Third Estate as almost all of the people", () => {
    expect(ESTATES.reduce((s, e) => s + PEOPLE[e], 0)).toBeCloseTo(100);
    expect(PEOPLE.third).toBeGreaterThanOrEqual(97);
  });

  it("lets the first two estates outvote the Third two to one when each estate has one vote", () => {
    expect(tally("estate", PRESETS.alone)).toMatchObject({ yes: 1, no: 2, passed: false });
  });

  it("lets the Third Estate win alone, narrowly, when each deputy has one vote", () => {
    expect(tally("head", PRESETS.alone)).toMatchObject({ yes: 611, no: 591, passed: true });
  });

  it("needs a strict majority inside an estate to flip that estate's vote", () => {
    expect(tally("estate", { clergy: 151, nobles: 0 }).passed).toBe(false);
    expect(tally("estate", { clergy: 152, nobles: 0 }).passed).toBe(true);
  });

  it("counts the late-June 1789 allies toward a large majority by head", () => {
    expect(tally("head", PRESETS.june)).toMatchObject({ yes: 611 + 149 + 40, passed: true });
  });

  for (const mode of ["estate", "head"] as const) {
    it(`seats every deputy once, inside the hall, without overlaps (${mode})`, () => {
      const s = seats(mode, PRESETS.june);
      expect(s).toHaveLength(TOTAL);
      expect(new Set(s.map((d) => d.key)).size).toBe(TOTAL);
      for (const d of s) {
        expect(d.x).toBeGreaterThan(0);
        expect(d.x).toBeLessThan(HALL.width);
        expect(d.y).toBeGreaterThan(0);
        expect(d.y).toBeLessThan(HALL.height);
      }
      let closest = Infinity;
      for (const [i, a] of s.entries()) for (const b of s.slice(i + 1)) closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y));
      expect(closest).toBeGreaterThan(7);
    });
  }

  it("keeps the same deputies when switching modes, so dots move instead of reappearing", () => {
    const byEstate = new Set(seats("estate", PRESETS.june).map((d) => d.key));
    const byHead = seats("head", PRESETS.june).map((d) => d.key);
    expect(byHead.every((k) => byEstate.has(k))).toBe(true);
  });

  it("puts yes voters on the left of the hall, past the middle when they win", () => {
    const s = seats("head", PRESETS.june);
    const yes = s.filter((d) => d.yes);
    const no = s.filter((d) => !d.yes);
    const angle = (d: { x: number; y: number }) => Math.atan2(HALL.height - 12 - d.y, d.x - HALL.width / 2);
    expect(Math.min(...yes.map(angle))).toBeGreaterThanOrEqual(Math.max(...no.map(angle)) - 0.05);
    expect(yes.some((d) => d.x > HALL.width / 2)).toBe(true);
  });
});

describe("the Declaration of the Rights of Man", () => {
  it("has 17 articles numbered in order", () => {
    expect(ARTICLES.map((a) => a.n)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });

  it("links every thinker card to at least one article", () => {
    for (const t of THINKERS) expect(articlesEchoing(t).length).toBeGreaterThan(0);
  });

  it("links the separation of powers in article 16 to Montesquieu", () => {
    expect(articlesEchoing("montesquieu").map((a) => a.n)).toEqual([16]);
  });
});

describe("regimes from 1789 to 1799", () => {
  it("starts with the Estates-General and ends with the Consulate", () => {
    expect(regimeAt(START).id).toBe("estates");
    expect(regimeAt(END).id).toBe("consulate");
  });

  it("lists regimes in time order, each after the last", () => {
    for (const [i, r] of REGIMES.entries()) if (i > 0) expect(r.from).toBeGreaterThan(REGIMES[i - 1]!.from);
  });

  it("puts the Terror between September 1793 and July 1794", () => {
    expect(regimeAt(ym(1793, 8)).id).not.toBe("terror");
    expect(regimeAt(ym(1793, 9)).id).toBe("terror");
    expect(regimeAt(ym(1794, 7)).id).toBe("terror");
    expect(regimeAt(ym(1794, 8)).id).not.toBe("terror");
  });

  it("keeps a king on the throne until August 1792 and none after", () => {
    expect(regimeAt(ym(1792, 7)).king).toBe(true);
    expect(regimeAt(ym(1792, 8)).king).toBe(false);
    const execution = EVENTS.find((e) => e.id === "king-executed")!;
    expect(regimeAt(execution.at).king).toBe(false);
  });

  it("goes from one king to a committee of 12, then five Directors, then three Consuls", () => {
    expect(regimeAt(ym(1790, 1)).executive.size).toBe(1);
    expect(regimeAt(ym(1794, 1)).executive.size).toBe(12);
    expect(regimeAt(ym(1797, 1)).executive.size).toBe(5);
    expect(regimeAt(END).executive.size).toBe(3);
  });

  it("orders the events and keeps them inside the timeline", () => {
    for (const [i, e] of EVENTS.entries()) {
      expect(e.at).toBeGreaterThanOrEqual(START);
      expect(e.at).toBeLessThanOrEqual(END);
      if (i > 0) expect(e.at * 31 + e.day).toBeGreaterThan(EVENTS[i - 1]!.at * 31 + EVENTS[i - 1]!.day);
    }
    expect(lastEventAt(ym(1789, 7)).id).toBe("bastille");
    expect(lastEventAt(ym(1799, 12)).id).toBe("brumaire");
  });
});
