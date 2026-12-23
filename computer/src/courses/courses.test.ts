import { describe, expect, it } from "vitest";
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

  it("gives every lesson a quiz and no challenge one", () => {
    for (const e of entries) expect(e.quiz !== null).toBe(e.place.kind === "lesson");
  });
});
