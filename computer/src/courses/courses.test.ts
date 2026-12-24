import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { courses, entries } from ".";

describe("course deck", () => {
  it("keeps the space between English words and an inline tag on the next line", () => {
    const tag = "strong|code|em|Term|a|b|i";
    const before = new RegExp(`[A-Za-z0-9,.;:)]\\n\\s*<(${tag})\\b[^>]*>[A-Za-z0-9]`, "g");
    const after = new RegExp(`[A-Za-z0-9.]</(${tag})>\\n\\s*[A-Za-z0-9(]`, "g");
    const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const joined = files.flatMap((f) => {
      const s = readFileSync(join(__dirname, f), "utf8");
      return [...s.matchAll(before), ...s.matchAll(after)].map((m) => `${f}:${s.slice(0, m.index).split("\n").length}`);
    });
    expect(joined).toEqual([]);
  });

  it("points every in-lesson link at a page that exists", () => {
    const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const hashes = new Set(entries.map((e) => e.hash));
    const broken = files.flatMap((f) =>
      [...readFileSync(join(__dirname, f), "utf8").matchAll(/href="#([^"]*)"/g)]
        .filter((m) => !hashes.has(m[1] ?? ""))
        .map((m) => `${f} → #${m[1]}`),
    );
    expect(broken).toEqual([]);
  });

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

  it("gives every lesson interview questions and no challenge any", () => {
    for (const e of entries) expect(e.interview !== null).toBe(e.place.kind === "lesson");
  });
});
