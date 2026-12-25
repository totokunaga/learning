// Wraps the first mention of each person in each lesson, in each language, in <Who id=…>. Safe to run again.
// Usage: bun scripts/people-links.ts
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { firstMentions, lessonMentions, wrapMentions, type Located } from "../src/people/mentions";

const ROOT = new URL("../", import.meta.url).pathname;
const COURSES = join(ROOT, "src/courses");
const WHO = join(ROOT, "src/components/Who");

const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : undefined);
/** A lesson is a .tsx file directly in a course folder. Its topic components sit one folder down. */
const lessons = readdirSync(COURSES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(join(COURSES, d.name)).filter((f) => f.endsWith(".tsx")).map((f) => join(COURSES, d.name, f)));

// A component two lessons share can hold a first mention for both, so key each target by its offset.
const targets = new Map<string, Map<number, Located>>();
for (const lesson of lessons)
  for (const m of firstMentions(lessonMentions(lesson, read)))
    if (!m.wrapped) targets.set(m.file, (targets.get(m.file) ?? new Map()).set(m.start, m));

for (const [file, byStart] of targets) {
  const spec = relative(dirname(file), WHO);
  writeFileSync(file, wrapMentions(read(file)!, [...byStart.values()], spec.startsWith(".") ? spec : `./${spec}`));
  console.log(`${relative(ROOT, file)}: wrapped ${byStart.size}`);
}
if (!targets.size) console.log("people-links: every first mention is already wrapped");
