import { describe, expect, it } from "vitest";
import { VERSIONS } from "../example/booking";
import { DIMENSIONS } from "./dimensions";
import { DAYS, simulate, waitDays, type Setup } from "./model";
import { personSteps, STEPS } from "./steps";

const turn = (id: string, side: "traditional" | "factory") => STEPS.find((s) => s.id === id)!.turns[side];
const report = (id: string, side: "traditional" | "factory") => {
  const a = turn(id, side).artifact;
  if (a.kind !== "report") throw new Error(`${id} has no report`);
  return a.rows.map((r) => [r.name.en, r.pass]);
};

describe("the same feature, both ways", () => {
  it("shows code that is part of the booking example's versions", () => {
    const shown = (id: string) => {
      const a = turn(id, "traditional").artifact;
      return a.kind === "code" ? a.code.replace("\n", " ") : "";
    };
    expect(VERSIONS["off-by-one"].source).toContain(shown("write"));
    expect(VERSIONS.correct.source).toContain(shown("decide"));
  });

  it("lets the mistake through the tests on both sides and stops it at one hidden scenario", () => {
    expect(report("test", "traditional")).toEqual([["Tests: 3 of 3 pass", true]]);
    expect(report("test", "factory")).toEqual([
      ["Try 1, tests: 3 of 3 pass", true],
      ["Try 1, hidden: 4 of 5 pass", false],
      ["Try 2, tests: 3 of 3 pass", true],
      ["Try 2, hidden: 5 of 5 pass", true],
    ]);
  });

  it("refuses a meeting that passes midnight, even in the fixed version", () => {
    const night = { room: "A", start: 23 * 60 + 30, end: 30 };
    expect(VERSIONS.correct.canBook([], night)).toBe(false);
  });

  it("needs a person at five of six steps in one way and three in the other", () => {
    expect(personSteps("traditional")).toEqual([1, 2, 3, 5, 6]);
    expect(personSteps("factory")).toEqual([1, 2, 6]);
  });
});

describe("dimensions", () => {
  it("compares eight, each with a case for both ways", () => {
    expect(new Set(DIMENSIONS.map((d) => d.id)).size).toBe(8);
    for (const d of DIMENSIONS) expect(d.traditionalFits.en && d.factoryFits.en, d.id).toBeTruthy();
  });
});

describe("the review queue", () => {
  const team: Setup = { written: 4, reviewed: 5, checksSettleHalf: false };
  const end = (s: Setup) => simulate(s)[DAYS]!;

  it("stays empty while review keeps up", () => {
    expect(simulate(team).every((d) => d.waiting === 0)).toBe(true);
    expect(end(team).merged).toBe(80);
  });

  it("merges no more when the team writes faster than it can review", () => {
    expect(end({ ...team, written: 6 }).merged).toBe(100);
    expect(end({ ...team, written: 12 }).merged).toBe(100);
    expect(end({ ...team, written: 12 }).waiting).toBe(140);
    expect(waitDays({ ...team, written: 12 }, end({ ...team, written: 12 }))).toBe(28);
  });

  it("merges more once checks settle half of the changes", () => {
    expect(end({ ...team, written: 12, checksSettleHalf: true })).toMatchObject({ merged: 220, waiting: 20 });
  });
});

it("merges the numbers of changes that the lesson's text gives for the queue demo", () => {
  const merged = (written: number, checksSettleHalf: boolean) => simulate({ written, reviewed: 5, checksSettleHalf })[DAYS]!.merged;
  expect([merged(4, false), merged(12, false), merged(12, true)]).toEqual([80, 100, 220]);
});
