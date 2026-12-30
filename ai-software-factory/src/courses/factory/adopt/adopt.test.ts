import { describe, expect, it } from "vitest";
import { lessons } from "..";
import { about, EVIDENCE, type Question } from "./evidence";
import { advise, ITEMS, TEAMS, VERDICTS, type Item } from "./readiness";
import { RECAP } from "./recap";

const QUESTIONS: readonly Question[] = ["speed", "quality", "unread"];

describe("evidence reader", () => {
  it("lets a student reach all seven sources", () => {
    const reachable = new Set(QUESTIONS.flatMap((q) => about(q).map((e) => e.id)));
    expect([...reachable].sort()).toEqual(["E1", "E2", "E3", "E4", "E5", "E6", "E7"]);
  });

  it("shows sources that disagree on speed and on quality", () => {
    for (const q of ["speed", "quality"] as const) expect(new Set(about(q).map((e) => e.points[q]!.direction)).size, q).toBeGreaterThan(1);
  });

  it("puts every value inside its own range, and every share between 0 and 100", () => {
    for (const e of EVIDENCE)
      for (const r of e.chart?.rows ?? []) {
        if (r.low !== undefined && r.high !== undefined) expect(r.low <= r.value && r.value <= r.high, `${e.id} ${r.label.en}`).toBe(true);
        if (e.chart!.scale === "share") expect(r.value > 0 && r.value <= 100).toBe(true);
      }
  });
});

describe("readiness checklist", () => {
  it("gives each example team a different answer", () => {
    expect(TEAMS.map((team) => [team.id, advise(team.has)])).toEqual([
      ["weekend", { verdict: "use-tool", next: "repetitive" }],
      ["startup", { verdict: "not-yet", next: "tests" }],
      ["slow", { verdict: "trial", next: "fast" }],
      ["ready", { verdict: "build", next: null }],
    ]);
  });

  it("starts a team that has nothing with an existing tool", () => {
    expect(advise(new Set())).toEqual({ verdict: "use-tool", next: "repetitive" });
  });

  it("never recommends any kind of factory without tests, specs, isolation, and somebody to review", () => {
    for (const item of ["tests", "specs", "isolation", "review"] as const) expect(advise(new Set(ITEMS.filter((i) => i !== item)))).toEqual({ verdict: "not-yet", next: item });
  });

  it("never moves a team back when it gains something", () => {
    for (let mask = 0; mask < 2 ** ITEMS.length; mask++) {
      const has = new Set<Item>(ITEMS.filter((_, i) => mask & (1 << i)));
      const before = VERDICTS.indexOf(advise(has).verdict);
      for (const gained of ITEMS) expect(VERDICTS.indexOf(advise(new Set([...has, gained])).verdict)).toBeGreaterThanOrEqual(before);
    }
  });
});

describe("recap", () => {
  it("names every earlier lesson by its sidebar title, in order", () => {
    expect(RECAP.map((r) => ({ id: r.id, title: r.title }))).toEqual(lessons.slice(0, -1).map((l) => ({ id: l.id, title: l.title })));
  });
});
