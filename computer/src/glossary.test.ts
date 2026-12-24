import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { GLOSSARY } from "./glossary";
import { courses } from "./courses";

const root = fileURLToPath(new URL("./courses/", import.meta.url));

/** For each GLOSSARY key, the course files that wrap a word in its `Term`, with how many times each one does. */
const uses = new Map<string, Map<string, number>>();
for (const file of readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx")))
  for (const [, key] of readFileSync(join(root, file), "utf8").matchAll(/<Term\s+def=\{GLOSSARY\.(\w+)\}/g)) {
    const files = uses.get(key!) ?? new Map<string, number>();
    files.set(file, (files.get(file) ?? 0) + 1);
    uses.set(key!, files);
  }

/** A lesson file wraps a term once per language its course is written in. */
const languages = (file: string) => courses.find((c) => file.startsWith(`${c.id}/`))?.langs.length ?? 2;

describe("glossary", () => {
  it("shows every definition in some lesson", () => {
    expect(Object.keys(GLOSSARY).filter((key) => !uses.has(key))).toEqual([]);
  });

  it("shows each definition at one first appearance, once in each language of its course", () => {
    const misplaced = [...uses]
      .filter(([, files]) => files.size !== 1 || [...files][0]![1] !== languages([...files][0]![0]))
      .map(([key, files]) => `${key}: ${[...files].map(([file, n]) => `${file} x${n}`).join(", ")}`);
    expect(misplaced).toEqual([]);
  });
});
