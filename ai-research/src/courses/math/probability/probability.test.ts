import { describe, expect, it } from "vitest";
import { ESSAYS, count, essays, lean, posterior, slots } from "./bayes";
import { advise, best, delays, density, logLikelihood, peak, sdForPeak } from "./likelihood";
import { GAMES, MOST, estimate, expected, history, play, spread, type GameId } from "./sampling";

const ids = Object.keys(GAMES) as GameId[];

describe("sampling", () => {
  it("knows the expected value and spread of each game", () => {
    expect(expected(GAMES.fair)).toBeCloseTo(3.5);
    expect(expected(GAMES.loaded)).toBeCloseTo(4.5);
    expect(expected(GAMES.ticket)).toBeCloseTo(10);
    expect(spread(GAMES.fair) ** 2).toBeCloseTo(35 / 12);
    expect(spread(GAMES.ticket)).toBeCloseTo(30);
  });
  it("ends close to the expected value after all draws", () => {
    for (const id of ids) {
      const { average } = estimate(play(GAMES[id], 1), MOST);
      expect(Math.abs(average - expected(GAMES[id]))).toBeLessThan((4 * spread(GAMES[id])) / Math.sqrt(MOST));
    }
  });
  it("makes a 95% interval that catches the truth in about 95 of 100 repeats", () => {
    const seeds = Array.from({ length: 300 }, (_, i) => i + 1);
    const hits = seeds.filter((s) => {
      const e = estimate(play(GAMES.fair, s), 100);
      return Math.abs(e.average - 3.5) <= e.margin!;
    }).length;
    expect(hits / seeds.length).toBeGreaterThan(0.91);
    expect(hits / seeds.length).toBeLessThan(0.985);
  });
  it("waits for many more draws before it gives the lopsided ticket an interval, so 95 of 100 still catch the truth", () => {
    expect(estimate(play(GAMES.ticket, 1), 100).margin).toBeNull();
    const seeds = Array.from({ length: 300 }, (_, i) => i + 1);
    const hits = seeds.filter((s) => {
      const e = estimate(play(GAMES.ticket, s), GAMES.ticket.enough);
      return e.margin !== null && Math.abs(e.average - 10) <= e.margin;
    }).length;
    expect(hits / seeds.length).toBeGreaterThan(0.91);
  });
  it("halves the margin with 4 times the draws, and gives none for a few draws", () => {
    const run = play(GAMES.fair, 3);
    expect(estimate(run, 400).margin! / estimate(run, 1600).margin!).toBeCloseTo(2, 0);
    expect(estimate(run, 10).margin).toBeNull();
  });
  it("draws the history from the first draw up to now", () => {
    const h = history(play(GAMES.fair, 1), 250);
    expect(h[0]!.n).toBe(1);
    expect(h.at(-1)!.n).toBe(250);
  });
});

describe("Bayes", () => {
  const d = { share: 0.05, catches: 0.9, falseAlarms: 0.1 };
  it("finds that a good detector is often wrong when AI essays are rare", () => {
    expect(count(d)).toEqual({ aiFlagged: 18, humanFlagged: 38, aiPassed: 2, humanPassed: 342 });
    expect(posterior(d)).toBeCloseTo(18 / 56, 2);
  });
  it("trusts the flag more when AI essays are common, or when there are no false alarms", () => {
    expect(posterior({ ...d, share: 0.5 })).toBeCloseTo(0.9);
    expect(posterior({ ...d, falseAlarms: 0 })).toBe(1);
    expect(posterior({ share: 0.05, catches: 0, falseAlarms: 0 })).toBeNull();
  });
  it("calls the flagged pile even when its whole-essay counts are equal, though the exact rates lean one way", () => {
    expect(lean(count(d))).toBe("human");
    expect(lean(count({ ...d, share: 0.5 }))).toBe("ai");
    const tie = { share: 0.01, catches: 0.9, falseAlarms: 0.01 };
    expect(posterior(tie)!).toBeLessThan(0.5);
    expect(lean(count(tie))).toBe("even");
    expect(lean(count({ share: 0.1, catches: 0.9, falseAlarms: 0.1 }))).toBe("even");
  });
  it("draws every essay once, with the counted flags", () => {
    const list = essays(d);
    expect(list.map((e) => e.id)).toEqual(Array.from({ length: ESSAYS }, (_, i) => i));
    expect(list.filter((e) => e.ai && e.flagged)).toHaveLength(18);
    expect(list.filter((e) => !e.ai && e.flagged)).toHaveLength(38);
    const s = slots(list, true);
    expect(new Set(s.map((x) => `${x.group}${x.index}`)).size).toBe(ESSAYS);
    expect(s.filter((x) => x.group === "flagged")).toHaveLength(56);
  });
});

describe("maximum likelihood", () => {
  it("is highest at the mean and spread of the data", () => {
    for (const seed of [1, 2, 3]) {
      const data = delays(seed);
      const top = best(data);
      const score = logLikelihood(data, top);
      for (const [dm, ds] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]] as const) expect(logLikelihood(data, { mean: top.mean + dm, sd: top.sd + ds })).toBeLessThan(score);
    }
  });
  it("gives a wider bell a lower top, and back", () => {
    expect(peak(2)).toBeLessThan(peak(1));
    expect(sdForPeak(peak(1.7))).toBeCloseTo(1.7);
    expect(density(5, { mean: 5, sd: 1 })).toBeCloseTo(0.3989, 3);
  });
  it("says to move a bell whose width is already best but whose mean is off", () => {
    for (const seed of [1, 2, 4]) {
      const data = delays(seed);
      const top = best(data);
      expect(advise(data, top)).toBe("best");
      expect(advise(data, { mean: top.mean + 0.5, sd: top.sd })).toBe("move-left");
      expect(advise(data, { mean: top.mean - 0.5, sd: top.sd })).toBe("move-right");
      expect(advise(data, { mean: top.mean, sd: top.sd * 0.6 })).toBe("narrow");
      expect(advise(data, { mean: top.mean, sd: top.sd * 1.6 })).toBe("wide");
    }
  });
});
