import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Runs every check at the same time. The build goes to its own temporary folder, so two people can run this at once. */
const out = mkdtempSync(join(tmpdir(), "factory-build-"));
const CHECKS: Readonly<Record<string, readonly string[]>> = {
  typecheck: ["bunx", "tsc", "-p", "tsconfig.json", "--noEmit"],
  vitest: ["bunx", "vitest", "run"],
  i18n: ["bun", "scripts/i18n-lint.ts"],
  prose: ["bun", "scripts/prose-lint.ts"],
  build: ["bunx", "vite", "build", "--outDir", out],
};

const results = await Promise.all(
  Object.entries(CHECKS).map(async ([name, cmd]) => {
    const p = Bun.spawn([...cmd], { stdout: "pipe", stderr: "pipe" });
    const [stdout, stderr, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    return { name, code, text: stdout + stderr };
  }),
);
for (const r of results) if (r.code !== 0) console.log(`--- ${r.name}\n${r.text}`);
for (const r of results) console.log(`${r.code === 0 ? "ok  " : "FAIL"} ${r.name}`);
process.exit(results.some((r) => r.code !== 0) ? 1 : 0);
