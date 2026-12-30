import { failing, HOLDOUT, VERSIONS, VISIBLE, type CanBook } from "../example/booking";
import { runFactory, type FactoryEvent, type Gate, type Limits, type Order, type Risk } from "../example/pipeline";

type Draft = { source: string; canBook: CanBook };

/** A first try that ignores the bookings. It is the only version here that the visible tests catch. */
const ALWAYS_YES: Draft = { source: "() => true", canBook: () => true };

export type RunId = "first-time" | "fixes-itself" | "stuck" | "high-risk";

export type Script = { risk: Risk; drafts: readonly Draft[] };

/** What the scripted agent hands in at each attempt. */
export const SCRIPTS: Readonly<Record<RunId, Script>> = {
  "first-time": { risk: "low", drafts: [VERSIONS.correct] },
  "fixes-itself": { risk: "low", drafts: [VERSIONS["off-by-one"], VERSIONS.correct] },
  stuck: { risk: "low", drafts: [ALWAYS_YES, VERSIONS.gamed, VERSIONS["off-by-one"]] },
  "high-risk": { risk: "high", drafts: [VERSIONS.correct] },
};

export const LIMITS: Limits = { attempts: 3, tokens: 100_000 };

/** Made up. The real run in `example/real-run.txt` shows a measured number. */
const TOKENS_PER_ATTEMPT = 14_000;

const GATES: readonly Gate<CanBook>[] = [
  { id: "tests", report: "open", run: async (c) => failing(c, VISIBLE) },
  { id: "holdout", report: "sealed", run: async (c) => failing(c, HOLDOUT) },
];

export type Frame = {
  event: FactoryEvent;
  attempt: number;
  /** The code on the line at this moment. */
  source: string;
  /** Feedback on its way to the agent. It arrives when a gate fails, and the agent reads it at its next attempt. */
  told: readonly string[];
  /** What the last gate found in this attempt. A person can read it, and it stays visible when the job is handed over. */
  failures: readonly string[];
  /** Tokens spent so far. */
  tokens: number;
};

/** Runs the real `runFactory` with a scripted agent, and returns what happened, one frame per event. */
export async function replay(id: RunId): Promise<readonly Frame[]> {
  const { risk, drafts } = SCRIPTS[id];
  const order: Order = { spec: "", risk };
  const heard: (readonly string[])[] = [];

  const { events } = await runFactory(
    order,
    async (_order, feedback, attempt) => {
      heard.push(feedback);
      return { code: drafts[attempt - 1]!.canBook, tokens: TOKENS_PER_ATTEMPT };
    },
    GATES,
    LIMITS,
  );

  let attempt = 0;
  let tokens = 0;
  let failures: readonly string[] = [];
  return events.map((event) => {
    if (event.kind === "built") {
      attempt = event.attempt;
      tokens += event.tokens;
      failures = [];
    }
    if (event.kind === "gate") failures = event.failures;
    const told = event.kind === "built" ? heard[attempt - 1] : event.kind === "gate" && failures.length > 0 ? heard[attempt] : undefined;
    return { event, attempt, source: drafts[attempt - 1]!.source, told: told ?? [], failures, tokens };
  });
}
