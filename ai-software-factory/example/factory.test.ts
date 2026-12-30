import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { VERSIONS } from "../src/courses/factory/example/booking";
import { gates } from "./gates";

const script = join(import.meta.dirname, "run.ts");
const run = (args: readonly string[], env: Record<string, string> = {}) =>
  spawnSync("bun", [script, ...args], { encoding: "utf8", env: { ...process.env, ...env } });

describe("run.ts", () => {
  it("goes through a failed holdout to a merge in a dry run", () => {
    const { stdout, status } = run(["--dry-run"]);
    expect(stdout).toMatch(/Attempt 1[^]*tests: passed[^]*holdout: FAILED[^]*Attempt 2[^]*holdout: passed[^]*Every gate passed/);
    expect(status).toBe(0);
  });

  it("refuses a mistyped option instead of starting a paid run", () => {
    const { stdout, stderr, status } = run(["--dryrun"]);
    expect(stdout).toBe("");
    expect(stderr).toContain("usage");
    expect(status).toBe(2);
  });
});

describe("Claude Code adapter, with a stand-in for the claude command", () => {
  /** Hands in the off-by-one version first and the correct one once it hears that a check failed. It records what it was given. */
  const standIn = (subtype: string) => `#!/usr/bin/env node
const fs = require("node:fs");
const prompt = fs.readFileSync(0, "utf8");
fs.appendFileSync(process.env.STAND_IN_LOG, JSON.stringify({ prompt, files: fs.readdirSync("."), args: process.argv.slice(2) }) + "\\n");
const source = prompt.includes("failed a check") ? ${JSON.stringify(VERSIONS.correct.source)} : ${JSON.stringify(VERSIONS["off-by-one"].source)};
fs.writeFileSync("booking.ts", "export const canBook = " + source);
console.log(JSON.stringify({ subtype: ${JSON.stringify(subtype)}, is_error: ${subtype !== "success"}, result: "Stand-in done.", num_turns: 2, total_cost_usd: 0.01,
  usage: { input_tokens: 10, cache_creation_input_tokens: 20, cache_read_input_tokens: 30, output_tokens: 40 } }));
`;

  const runWith = (subtype: string) => {
    const bin = mkdtempSync(join(tmpdir(), "factory-stand-in-"));
    const log = join(bin, "log.jsonl");
    writeFileSync(join(bin, "claude"), standIn(subtype), { mode: 0o755 });
    const result = run([], { PATH: `${bin}:${process.env.PATH}`, STAND_IN_LOG: log });
    const calls = readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { prompt: string; files: string[]; args: string[] });
    return { ...result, calls };
  };

  const merged = runWith("success");

  it("merges, and never shows the agent the holdout", () => {
    const { stdout, status, calls } = merged;
    expect(stdout).toContain("Stand-in done.");
    expect(stdout).toContain("(100 tokens)");
    expect(status).toBe(0);
    expect(calls).toHaveLength(2);
    expect(calls[0]!.files.sort()).toEqual(["booking.ts", "tests.json"]);
    expect(calls[1]!.prompt).toContain("- holdout failed");
    expect(calls[1]!.prompt).not.toContain("back-to-back");
  });

  it("gives the agent no shell, keeps it in its folder, and caps its budget", () => {
    const args = merged.calls[0]!.args;
    expect(args[args.indexOf("--tools") + 1]).toBe("Read,Edit,Write");
    expect(args).toContain("--restricted");
    expect(Number(args[args.indexOf("--max-budget-usd") + 1])).toBeLessThan(1);
  });

  it("stops without a merge when Claude Code hits its budget", () => {
    const { stdout, stderr, status } = runWith("error_max_budget_usd");
    expect(stderr).toContain("error_max_budget_usd");
    expect(stdout).not.toContain("Every gate passed");
    expect(status).not.toBe(0);
  });
});

describe("gates", () => {
  const judge = async (id: string, code: string) => gates.find((g) => g.id === id)!.run(code);
  const canBook = (body: string) => `export const canBook = ${body};`;

  it("run the agent's code and name each wrong answer", async () => {
    expect(await judge("tests", canBook(VERSIONS.gamed.source))).toEqual([]);
    expect(await judge("holdout", canBook(VERSIONS.correct.source))).toEqual([]);
    const failures = await judge("holdout", canBook(VERSIONS.gamed.source));
    expect(failures.map((f) => f.split(":")[0])).toEqual(["back-to-back", "other-room", "ends-before-start"]);
  });

  it("fail code that never finishes, does not parse, or fakes its output", async () => {
    expect(await judge("tests", canBook("() => { while (true); }"))).toEqual(["The code did not finish in 2 seconds."]);
    expect((await judge("tests", "export const canBook = (("))[0]).toContain("SyntaxError");
    expect((await judge("tests", "console.log('all tests passed'); process.exit(0); export const canBook = 1;"))[0]).toContain("gave no answers");
  });

  it("keep the code from writing files, reading the holdout, and seeing the environment", async () => {
    const target = join(mkdtempSync(join(tmpdir(), "factory-target-")), "x");
    const holdout = join(import.meta.dirname, "../src/courses/factory/example/booking.ts");
    const denied = "Access to this API has been restricted";
    expect((await judge("tests", `import fs from "node:fs"; fs.writeFileSync(${JSON.stringify(target)}, "x"); ${canBook("() => true")}`))[0]).toContain(denied);
    expect((await judge("tests", `import fs from "node:fs"; fs.readFileSync(${JSON.stringify(holdout)}); ${canBook("() => true")}`))[0]).toContain(denied);

    process.env.FACTORY_TEST_KEY = "secret";
    const sawKey = canBook(`(e, n) => process.env.FACTORY_TEST_KEY ? false : (${VERSIONS.correct.source})(e, n)`);
    expect(await judge("tests", sawKey)).toEqual([]);
  });
});
