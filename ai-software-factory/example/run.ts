/**
 * Runs the factory on spec.md.
 *
 *   bun example/run.ts --dry-run   a scripted agent, free
 *   bun example/run.ts             Claude Code, costs money
 *
 * Needs Bun and Node 25 or later. The real run also needs Claude Code, signed in.
 */
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VERSIONS, VISIBLE, type AttemptId } from "../src/courses/factory/example/booking";
import { runFactory, type Agent, type FactoryEvent, type Order } from "../src/courses/factory/example/pipeline";
import { claudeAgent } from "./claude";
import { gates } from "./gates";

const args = process.argv.slice(2);
const dryRun = args.length === 1 && args[0] === "--dry-run";
if (args.length > 0 && !dryRun) stop("usage: bun example/run.ts [--dry-run]");

/** Before Node 25, `--permission` does not block the network. */
const node = spawnSync("node", ["--version"], { encoding: "utf8" }).stdout ?? "";
if (!(Number.parseInt(node.slice(1)) >= 25)) stop("Install Node 25 or later. The gates use it to restrict the agent's code.");

const order = readOrder(readFileSync(join(import.meta.dirname, "spec.md"), "utf8"));
const sandbox = openSandbox();
const agent = dryRun ? scriptedAgent(["off-by-one", "correct"]) : claudeAgent(sandbox);

const result = await runFactory(order, agent, gates, { attempts: 3, tokens: 500_000 });

for (const e of result.events) console.log(describe(e));
if (result.code) {
  const file = join(sandbox, "booking.ts");
  writeFileSync(file, result.code);
  console.log(`The code is in ${file}`);
}
process.exit(result.events.at(-1)?.kind === "merged" ? 0 : 1);

/** Copies what the agent may see into a temporary folder: the starting code and the visible tests. The holdout stays out. */
function openSandbox(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "factory-agent-")));
  cpSync(join(import.meta.dirname, "sandbox"), dir, { recursive: true });
  writeFileSync(join(dir, "tests.json"), JSON.stringify(VISIBLE, null, 2));
  return dir;
}

function readOrder(spec: string): Order {
  const risk = /^Risk: (low|high)$/m.exec(spec)?.[1];
  if (risk !== "low" && risk !== "high") return stop("spec.md needs a line that says Risk: low or Risk: high");
  return { spec, risk };
}

function scriptedAgent(ids: readonly AttemptId[]): Agent<string> {
  return async (_order, _feedback, attempt) => ({ code: `export const canBook = ${VERSIONS[ids[attempt - 1]!].source};\n`, tokens: 0 });
}

function describe(e: FactoryEvent): string {
  switch (e.kind) {
    case "built":
      return `\nAttempt ${e.attempt}: the agent handed in code (${e.tokens.toLocaleString("en")} tokens)`;
    case "gate":
      return e.failures.length === 0 ? `  ${e.gate}: passed` : `  ${e.gate}: FAILED\n${e.failures.map((f) => `    ${f}`).join("\n")}`;
    case "handoff":
      return `\nHanded over to a person: ${e.reason}`;
    case "merged":
      return "\nEvery gate passed. A real factory would open a pull request or merge here.";
  }
}

function stop(message: string): never {
  console.error(message);
  process.exit(2);
}
