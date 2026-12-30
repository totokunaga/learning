import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Runs every check at the same time.
 *
 *   bun scripts/check.ts            the whole course, with a build in its own temporary folder
 *   bun scripts/check.ts math       only problems in phase `math`, so another author's half-written page does not fail yours
 */
const phase = process.argv[2];
const CHECKS: Readonly<Record<string, readonly string[]>> = {
  typecheck: ["bunx", "tsc", "-p", "tsconfig.json", "--noEmit"],
  vitest: ["bunx", "vitest", "run", ...(phase ? [`src/courses/${phase}/`, "src/courses/courses.test.ts"] : [])],
  i18n: ["bun", "scripts/i18n-lint.ts"],
  prose: ["bun", "scripts/prose-lint.ts"],
  ...(phase ? {} : { build: ["bunx", "vite", "build", "--outDir", mkdtempSync(join(tmpdir(), "ai-research-build-"))] }),
};

/** With a phase, a line-based tool fails only on lines that name one of the phase's files. */
const mine = (line: string) => new RegExp(`src/(courses|glossary|photos/manifest)/${phase}\\b`).test(line);

const results = await Promise.all(
  Object.entries(CHECKS).map(async ([name, cmd]) => {
    const p = Bun.spawn([...cmd], { stdout: "pipe", stderr: "pipe", env: { ...process.env, PHASE: phase ?? "" } });
    const [stdout, stderr, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    const text = stdout + stderr;
    if (!phase || name === "vitest") return { name, code, text };
    const lines = text.split("\n").filter(mine);
    return { name, code: lines.length ? 1 : 0, text: lines.join("\n") };
  }),
);
for (const r of results) if (r.code !== 0) console.log(`--- ${r.name}\n${r.text}`);
for (const r of results) console.log(`${r.code === 0 ? "ok  " : "FAIL"} ${r.name}`);
process.exit(results.some((r) => r.code !== 0) ? 1 : 0);
