/** A circuit breaker sits between a caller and a service it depends on. Time is in seconds. */
export type Breaker =
  | { readonly state: "closed"; readonly failures: number }
  | { readonly state: "open"; readonly openedAt: number };

export type State = "closed" | "open" | "half-open";

export const BREAKER = {
  /** Failures in a row that open the breaker. */
  threshold: 3,
  /** Seconds the breaker stays open before it lets one trial call through. */
  cooldown: 5,
} as const;

export const CLOSED: Breaker = { state: "closed", failures: 0 };

/** An open breaker turns half-open once the cooldown has passed. The next call is the trial. */
export function stateAt(b: Breaker, now: number): State {
  if (b.state === "closed") return "closed";
  return now - b.openedAt >= BREAKER.cooldown ? "half-open" : "open";
}

/** ok: the service answered. timeout: the call waited and gave up. short-circuit: the breaker failed it at once. */
export type Outcome = "ok" | "timeout" | "short-circuit";

export type Call = {
  readonly from: State;
  readonly next: Breaker;
  readonly outcome: Outcome;
  /** The call reached the service, so it used the service's time and the caller's wait. */
  readonly reached: boolean;
};

export function call(b: Breaker, now: number, serviceUp: boolean): Call {
  const from = stateAt(b, now);
  if (from === "open") return { from, next: b, outcome: "short-circuit", reached: false };
  if (serviceUp) return { from, next: CLOSED, outcome: "ok", reached: true };
  if (from === "half-open") return { from, next: { state: "open", openedAt: now }, outcome: "timeout", reached: true };
  const failures = (b.state === "closed" ? b.failures : 0) + 1;
  const next: Breaker = failures >= BREAKER.threshold ? { state: "open", openedAt: now } : { state: "closed", failures };
  return { from, next, outcome: "timeout", reached: true };
}

/** Runs one call per second, starting at second 0, with the service up or down at each second. */
export function replay(health: readonly boolean[]): readonly Call[] {
  const calls: Call[] = [];
  let b = CLOSED;
  health.forEach((up, now) => {
    const c = call(b, now, up);
    calls.push(c);
    b = c.next;
  });
  return calls;
}
