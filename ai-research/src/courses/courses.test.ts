import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { entries, lessons } from ".";
import { glossaries, termsOf } from "../glossary";

const read = (f: string) => readFileSync(join(__dirname, f), "utf8");
const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));

describe("course deck", () => {
  it("keeps the space between English words and an inline tag on the next line", () => {
    const tag = "strong|code|em|Term|Tex|a|b|i";
    const before = new RegExp(`[A-Za-z0-9,.;:)]\\n\\s*<(${tag})\\b[^>]*>[A-Za-z0-9]`, "g");
    const after = new RegExp(`[A-Za-z0-9.]</(${tag})>\\n\\s*[A-Za-z0-9(]`, "g");
    const joined = files.flatMap((f) => {
      const s = read(f);
      return [...s.matchAll(before), ...s.matchAll(after)].map((m) => `${f}:${s.slice(0, m.index).split("\n").length}`);
    });
    expect(joined).toEqual([]);
  });

  it("points every in-lesson link at a page that exists", () => {
    const hashes = new Set(entries.map((e) => e.hash));
    const broken = files.flatMap((f) => [...read(f).matchAll(/href="#([^"]*)"/g)].filter((m) => !hashes.has(m[1] ?? "")).map((m) => `${f} → #${m[1]}`));
    expect(broken).toEqual([]);
  });

  it("gives every page its own hash", () => {
    expect(new Set(entries.map((e) => e.hash)).size).toBe(entries.length);
  });

  it("covers all seven phases", () => {
    expect(lessons.map((l) => l.subs.length)).toEqual([5, 6, 6, 8, 6, 7, 8]);
  });

  it("shows pop-up definitions only in Lesson.tsx, because a stage clips them", () => {
    expect(files.filter((f) => !f.endsWith("/Lesson.tsx") && /<Term\b/.test(read(f)))).toEqual([]);
    const inStage = files.filter((f) => [...read(f).matchAll(/<Stage\b[\s\S]*?<\/Stage>/g)].some((m) => /<Term\b/.test(m[0])));
    expect(inStage).toEqual([]);
  });
});

describe("glossary", () => {
  it("defines each term once, on a page that exists", () => {
    const hashes = new Set(entries.map((e) => e.hash));
    const seen = new Map<string, string>();
    for (const [phase, terms] of Object.entries(glossaries))
      for (const [id, e] of Object.entries(terms)) {
        expect(e.home.split("/")[0], `${id} belongs in the file of its home phase`).toBe(phase);
        expect(hashes.has(e.home), `${id} has an unknown home ${e.home}`).toBe(true);
        for (const key of [id, e.term.en.toLowerCase()]) {
          expect(seen.get(key) ?? id, `"${key}" is defined twice`).toBe(id);
          seen.set(key, id);
        }
      }
  });
});

/** `scripts/check.ts <phase>` sets PHASE, so one author's question does not fail another's check. */
const mine = entries.filter((e) => !process.env.PHASE || e.lesson.id === process.env.PHASE);

const count = (s: string, tag: string) => [...s.matchAll(new RegExp(`<${tag}\\b`, "g"))].length;

describe.each(mine.map((e) => [e.hash, e] as const))("%s", (hash, e) => {
  const page = `${hash}/Lesson.tsx`;
  const s = existsSync(join(__dirname, page)) ? read(page) : "";
  const written = !s.includes("<Placeholder");

  it.runIf(written)("has the parts every sub-lesson needs", () => {
    expect(count(s, "h2"), "sections").toBeGreaterThanOrEqual(2);
    expect(count(s, "Stage"), "interactive stages").toBeGreaterThanOrEqual(2);
    expect(count(s, "Callout"), "callouts").toBeGreaterThanOrEqual(1);
    expect(count(s, "RealPhotos"), "photo blocks").toBeGreaterThanOrEqual(1);
    expect(e.sub.interview.length).toBeGreaterThanOrEqual(2);
  });

  it.runIf(written)("introduces at least four terms and gives each a pop-up where it first appears", () => {
    const words = termsOf(hash);
    expect(words.length).toBeGreaterThanOrEqual(4);
    // Twice: once in the English prose and once in the Japanese.
    const missing = words.filter((w) => [...s.matchAll(new RegExp(`<Term id="${w.id}"`, "g"))].length < 2).map((w) => w.id);
    expect(missing, "terms whose home is this page but that it never shows in both languages").toEqual([]);
  });
});

const questions = mine.flatMap((e) => e.sub.interview.map((q, i) => ({ id: `${e.hash} Q${i + 1}`, ...q })));
const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z0-9"“(])|(?<=[。？！])/).filter((s) => s.trim());
const firstAsked = (question: string) => sentences(question).find((s) => s.trim().endsWith("?")) ?? "";

describe("interview short answers", () => {
  it("are one or two sentences in each language", () => {
    for (const q of questions) {
      expect(sentences(q.short.en).length, q.id).toBeLessThanOrEqual(2);
      expect(sentences(q.short.ja).length, q.id).toBeLessThanOrEqual(2);
    }
  });

  it("start a why question's answer with Because, and end its Japanese with から or ため", () => {
    for (const q of questions.filter((q) => /^Why\b/.test(firstAsked(q.question.en).trim()))) {
      expect(q.short.en, q.id).toMatch(/^Because\b/);
      expect(sentences(q.short.ja)[0], q.id).toMatch(/(から|ため)(です|だ)?。$/);
    }
  });

  it("do not repeat the explanation's first sentence", () => {
    for (const q of questions) expect(sentences(q.answer.en)[0], q.id).not.toBe(sentences(q.short.en)[0]);
  });
});
