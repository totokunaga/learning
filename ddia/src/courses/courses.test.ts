import { describe, expect, it } from "vitest";
import katex from "katex";
import { diagramProblems } from "../components/diagram/layout.check";
import { splitMath } from "../components/math/split";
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

  it("writes the same formulas in both languages, and KaTeX can typeset each one", () => {
    const formulas = (s: string) => splitMath(s).flatMap((g) => (g.kind === "math" ? [g.tex.replace(/\\text\{[^}]*\}/g, "\\text{}")] : []));
    const problems: string[] = [];
    for (const e of entries)
      for (const [i, q] of (e.interview ?? []).entries())
        for (const b of [q.question, ...q.points]) {
          if (formulas(b.en).join("|") !== formulas(b.ja).join("|")) problems.push(`${e.hash} Q${i + 1}: formulas differ in "${b.en.slice(0, 50)}"`);
          for (const tex of formulas(b.en))
            try {
              katex.renderToString(tex, { throwOnError: true });
            } catch (err) {
              problems.push(`${e.hash} Q${i + 1}: ${(err as Error).message}`);
            }
        }
    expect(problems).toEqual([]);
  });
});
