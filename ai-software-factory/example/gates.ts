import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { HOLDOUT, VISIBLE, type Case } from "../src/courses/factory/example/booking";
import type { Gate } from "../src/courses/factory/example/pipeline";

const TIMEOUT_MS = 2_000;

/** Each gate takes the text of the agent's booking.ts, runs it, and compares its answers with the right ones. */
export const gates: readonly Gate<string>[] = [gate("tests", "open", VISIBLE), gate("holdout", "sealed", HOLDOUT)];

function gate(id: string, report: Gate<string>["report"], cases: readonly Case[]): Gate<string> {
  return {
    id,
    report,
    run: async (code) => {
      const answers = ask(code, cases);
      if (typeof answers === "string") return [answers];
      return cases
        .filter((c, i) => answers[i] !== c.expected)
        .map((c) => `${c.id}: canBook(${JSON.stringify(c.existing)}, ${JSON.stringify(c.next)}) should return ${c.expected}`);
    },
  };
}

/**
 * Asks untrusted code for its answers. Returns them, or a message when the code gave none.
 * The code runs in a separate process with a time limit. It does not get this process's environment, which may hold keys.
 * `--permission` stops it from writing files, starting programs, using the network, or reading outside its own folder.
 * Node's documentation calls that a seat belt, not protection from malicious code. For real work, use a container or a virtual machine.
 */
function ask(code: string, cases: readonly Case[]): readonly unknown[] | string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "factory-gate-")));
  writeFileSync(join(dir, "booking.ts"), code);
  cpSync(join(import.meta.dirname, "answer.mjs"), join(dir, "answer.mjs"));

  const run = spawnSync("node", ["--permission", `--allow-fs-read=${dir}`, "answer.mjs"], {
    cwd: dir,
    env: { PATH: process.env.PATH },
    input: JSON.stringify(cases.map(({ existing, next }) => ({ existing, next }))),
    timeout: TIMEOUT_MS,
    killSignal: "SIGKILL",
    encoding: "utf8",
  });

  const failure = run.error as NodeJS.ErrnoException | undefined;
  if (failure?.code === "ENOENT") throw failure;
  if (failure?.code === "ETIMEDOUT") return `The code did not finish in ${TIMEOUT_MS / 1000} seconds.`;
  return parseAnswers(run.stdout, cases.length) ?? `The code gave no answers. ${/^\w*Error.*$/m.exec(run.stderr)?.[0] ?? ""}`.trim();
}

function parseAnswers(stdout: string, count: number): readonly unknown[] | null {
  try {
    const answers: unknown = JSON.parse(stdout);
    return Array.isArray(answers) && answers.length === count ? answers : null;
  } catch {
    return null;
  }
}
