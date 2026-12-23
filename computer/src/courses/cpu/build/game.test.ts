import { describe, expect, it } from "vitest";
import { lessons } from "..";
import { LANGS } from "../../../i18n";
import { START, STEPS, built, finished, firstTry, options, play, type State } from "./game";

function winRest(from: State): State {
  let s = from;
  for (let i = 0; i < STEPS.length && !finished(s); i++)
    s = play(play(s, { type: "pick", choice: STEPS[s.step]!.answer }), { type: "next" });
  return s;
}

describe("steps", () => {
  it("offers 3 or 4 options with different labels in every language", () => {
    for (const step of STEPS) {
      const opts = options(step, 0);
      expect(opts.length).toBeGreaterThanOrEqual(3);
      expect(opts.length).toBeLessThanOrEqual(4);
      for (const lang of LANGS) expect(new Set(opts.map((o) => o.label[lang])).size).toBe(opts.length);
    }
  });

  it("links every step to a lesson, in course order, and covers every lesson", () => {
    const order = lessons.map((l) => l.id as string);
    const at = STEPS.map((s) => order.indexOf(s.lesson));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(new Set(at).size).toBe(lessons.length);
  });

  it("adds a different part at every step", () => {
    expect(new Set(STEPS.map((s) => s.part)).size).toBe(STEPS.length);
  });
});

describe("option order", () => {
  it("is the same every time for one step and round, and holds every option once", () => {
    for (const step of STEPS) {
      expect(options(step, 3)).toEqual(options(step, 3));
      expect(new Set(options(step, 3))).toEqual(new Set([step.answer, ...step.distractors]));
    }
  });

  it("puts the answer in more than one position", () => {
    const slots = new Set(STEPS.map((s) => options(s, 0).indexOf(s.answer)));
    expect(slots.size).toBeGreaterThan(1);
  });

  it("changes on a new round", () => {
    expect(STEPS.some((s) => options(s, 0).indexOf(s.answer) !== options(s, 1).indexOf(s.answer))).toBe(true);
  });
});

describe("play", () => {
  it("gives a perfect score and the whole build to a student who always picks the answer", () => {
    const end = winRest(START);
    expect(finished(end)).toBe(true);
    expect(firstTry(end)).toBe(STEPS.length);
    expect(end.missed).toEqual([]);
    expect(built(end)).toEqual(STEPS.map((s) => s.part));
  });

  it("keeps the step after a wrong pick and counts it as missed", () => {
    const first = STEPS[0]!;
    const miss = first.distractors[0]!;
    const s = play(START, { type: "pick", choice: miss });
    expect(s.step).toBe(0);
    expect(s.placed).toBe(false);
    expect(s.wrong).toEqual([miss]);
    expect(s.missed).toEqual([first.part]);
    expect(built(s)).toEqual([]);

    const again = play(s, { type: "pick", choice: miss });
    expect(again.wrong).toEqual([miss]);
    expect(play(again, { type: "next" })).toEqual(again);

    const placed = play(again, { type: "pick", choice: first.answer });
    expect(built(placed)).toEqual([first.part]);
    const end = winRest(play(placed, { type: "next" }));
    expect(finished(end)).toBe(true);
    expect(firstTry(end)).toBe(STEPS.length - 1);
    expect(end.missed).toEqual([first.part]);
  });

  it("ignores options from another step and picks after the answer", () => {
    const placed = play(START, { type: "pick", choice: STEPS[0]!.answer });
    expect(play(placed, { type: "pick", choice: STEPS[0]!.distractors[0]! })).toEqual(placed);
    expect(play(START, { type: "pick", choice: STEPS[1]!.distractors[0]! })).toEqual(START);
  });

  it("starts over with nothing built on Build again", () => {
    const missedOne = play(START, { type: "pick", choice: STEPS[0]!.distractors[0]! });
    const again = play(winRest(missedOne), { type: "restart" });
    expect(again).toEqual({ ...START, round: 1 });
    expect(built(again)).toEqual([]);
    expect(finished(again)).toBe(false);
  });
});
