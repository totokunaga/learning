/** A small software factory: an agent builds, checks judge, and a person gets whatever the checks cannot settle. */

export type Risk = "low" | "high";

export type Order = { spec: string; risk: Risk };

export type Attempt<Code> = { code: Code; tokens: number };

/** Writes one version of the code. `feedback` is what the last failed gate said. */
export type Agent<Code> = (order: Order, feedback: readonly string[], attempt: number) => Promise<Attempt<Code>>;

export type Gate<Code> = {
  id: string;
  /** "open" sends the agent each failure. "sealed" sends only the gate's name, so the agent cannot fit its code to the cases. */
  report: "open" | "sealed";
  /** One message per failure. An empty list means the code passed. */
  run: (code: Code) => Promise<readonly string[]>;
};

export type Limits = { attempts: number; tokens: number };

export type HandoffReason = "out-of-attempts" | "out-of-tokens" | "high-risk";

export type FactoryEvent =
  | { kind: "built"; attempt: number; tokens: number }
  | { kind: "gate"; attempt: number; gate: string; failures: readonly string[] }
  | { kind: "handoff"; reason: HandoffReason }
  | { kind: "merged" };

export type Result<Code> = { events: readonly FactoryEvent[]; code: Code | null; tokens: number };

export async function runFactory<Code>(
  order: Order,
  agent: Agent<Code>,
  gates: readonly Gate<Code>[],
  limits: Limits,
): Promise<Result<Code>> {
  const events: FactoryEvent[] = [];
  let feedback: readonly string[] = [];
  let code: Code | null = null;
  let tokens = 0;

  const stop = (last: FactoryEvent): Result<Code> => ({ events: [...events, last], code, tokens });

  for (let attempt = 1; attempt <= limits.attempts; attempt++) {
    const built = await agent(order, feedback, attempt);
    code = built.code;
    tokens += built.tokens;
    events.push({ kind: "built", attempt, tokens: built.tokens });

    const failed = await firstFailure(gates, built.code, attempt, events);
    if (!failed) return stop(order.risk === "high" ? { kind: "handoff", reason: "high-risk" } : { kind: "merged" });

    if (tokens >= limits.tokens) return stop({ kind: "handoff", reason: "out-of-tokens" });
    feedback = failed;
  }
  return stop({ kind: "handoff", reason: "out-of-attempts" });
}

/** Runs the gates in order and stops at the first that fails. Returns the feedback for the agent, or null if all passed. */
async function firstFailure<Code>(gates: readonly Gate<Code>[], code: Code, attempt: number, events: FactoryEvent[]) {
  for (const gate of gates) {
    const failures = await gate.run(code);
    events.push({ kind: "gate", attempt, gate: gate.id, failures });
    if (failures.length > 0) return gate.report === "open" ? failures : [`${gate.id} failed`];
  }
  return null;
}
