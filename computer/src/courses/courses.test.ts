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

const questions = entries.flatMap((e) => (e.interview ?? []).map((q, i) => ({ id: `${e.hash} Q${i + 1}`, ...q })));
const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z0-9"“(])|(?<=[。？！])/).filter((s) => s.trim());
const firstAsked = (question: string) => sentences(question).find((s) => s.trim().endsWith("?")) ?? "";

describe("interview short answers", () => {
  it("are one or two sentences in each language", () => {
    for (const q of questions) {
      expect(sentences(q.short.en).length, q.id).toBeLessThanOrEqual(2);
      expect(sentences(q.short.ja).length, q.id).toBeLessThanOrEqual(2);
      if (q.short.fr) expect(sentences(q.short.fr).length, q.id).toBeLessThanOrEqual(2);
    }
  });

  it("start a why question's answer with Because and Parce que, and end its Japanese with から or ため", () => {
    const why = questions.filter((q) => /^Why\b/.test(firstAsked(q.question.en).trim()));
    expect(why.length).toBeGreaterThan(0);
    for (const q of why) {
      expect(q.short.en, q.id).toMatch(/^Because\b/);
      expect(sentences(q.short.ja)[0], q.id).toMatch(/(から|ため)(です|だ)?。$/);
      if (q.short.fr) expect(q.short.fr, q.id).toMatch(/^Parce qu/);
    }
  });

  it("do not repeat the explanation's first sentence", () => {
    for (const q of questions) expect(sentences(q.answer.en)[0], q.id).not.toBe(sentences(q.short.en)[0]);
  });
});
