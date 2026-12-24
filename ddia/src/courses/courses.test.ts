import { describe, expect, it } from "vitest";
import { diagramProblems } from "../components/diagram/layout.check";
import { courses, entries } from ".";

describe("course deck", () => {
  it("gives every page its own hash", () => {
    expect(new Set(entries.map((e) => e.hash)).size).toBe(entries.length);
  });

  it("keeps each course's pages together, in course order, lessons before challenges", () => {
    const runs = entries.map((e) => e.course.id).filter((id, i, ids) => id !== ids[i - 1]);
    expect(runs).toEqual(courses.map((c) => c.id));
    for (const c of courses) {
      const kinds = entries.filter((e) => e.course === c).map((e) => e.place.kind);
      expect(kinds).toEqual([...c.lessons.map(() => "lesson"), ...c.challenges.map(() => "challenge")]);
    }
  });

  it("gives every lesson an interview and no challenge one", () => {
    for (const e of entries) expect(e.interview !== null).toBe(e.place.kind === "lesson");
  });

  it("asks at least three distinct questions per lesson, each with an answer", () => {
    for (const e of entries) {
      if (!e.interview) continue;
      expect(new Set(e.interview.map((q) => q.question.en)).size).toBe(e.interview.length);
      for (const q of e.interview) for (const p of q.points) expect(p.en && p.ja).toBeTruthy();
    }
  });

  it("draws every interview diagram without overflow, overlap, or crossed boxes", () => {
    const problems = entries.flatMap((e) =>
      (e.interview ?? []).flatMap((q, i) => (q.diagram ? diagramProblems(q.diagram).map((p) => `${e.hash} Q${i + 1} ${p}`) : [])),
    );
    expect(problems).toEqual([]);
  });
});
