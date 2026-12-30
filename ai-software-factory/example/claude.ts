import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Agent, Order } from "../src/courses/factory/example/pipeline";

const TOOLS = "Read,Edit,Write";

/** `--restricted` keeps the file tools inside the folder Claude Code starts in, so it cannot open the holdout. */
const ARGS: readonly string[] = [
  "--print",
  "--output-format", "json",
  "--restricted",
  "--strict-mcp-config",
  "--tools", TOOLS,
  "--allowedTools", TOOLS,
  "--permission-mode", "dontAsk",
  "--max-budget-usd", "0.30",
  "--no-session-persistence",
];

/** Runs Claude Code inside `sandbox`, as a new session for each attempt. It can edit files there, and it has no shell. */
export const claudeAgent = (sandbox: string): Agent<string> => async (order, feedback, attempt) => {
  console.log(`Attempt ${attempt}: Claude Code is working in ${sandbox}`);
  const run = spawnSync("claude", ARGS, { cwd: sandbox, input: prompt(order, feedback), timeout: 5 * 60_000, encoding: "utf8" });
  if (run.error) throw run.error;
  const report = readReport(run.stdout);
  console.log(`  ${report.turns} turns, $${report.dollars.toFixed(4)}. It says: ${report.message}`);
  return { code: readFileSync(join(sandbox, "booking.ts"), "utf8"), tokens: report.tokens };
};

const prompt = (order: Order, feedback: readonly string[]) =>
  [
    "Do the work this spec describes. booking.ts holds the starting code, and tests.json holds example cases.",
    order.spec,
    feedback.length > 0 && `Your last version failed a check. Read booking.ts again and fix it.\n${feedback.map((f) => `- ${f}`).join("\n")}`,
    "Finish with one sentence that says what you changed.",
  ]
    .filter(Boolean)
    .join("\n\n");

type Report = { tokens: number; dollars: number; turns: number; message: string };

/** Reads what `--output-format json` prints. Throws when the run stopped early, for example at the budget limit. */
function readReport(stdout: string): Report {
  const r = JSON.parse(stdout);
  if (r.subtype !== "success" || r.is_error) throw new Error(`Claude Code stopped early: ${r.subtype}. ${r.result ?? ""}`);
  const u = r.usage;
  return {
    tokens: u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens + u.output_tokens,
    dollars: r.total_cost_usd,
    turns: r.num_turns,
    message: String(r.result).trim(),
  };
}
