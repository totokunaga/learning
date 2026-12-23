/**
 * Two clients share one file through a lock service that hands out leases, as in DDIA chapter 8,
 * figures 8-4 and 8-5 on pages 302 and 303. Client 1 may freeze in a process pause after it checks its lease.
 * Times are in seconds.
 */
export type Client = "c1" | "c2";
export type Actor = Client | "lock" | "storage";

/** How long a lease lasts. Spanner's leader leases also last 10 s by default. */
export const LEASE_S = 10;
/** How long any message takes to arrive. */
export const FLIGHT_S = 1;
/** The first fencing token. The book's figures start at 33. */
export const FIRST_TOKEN = 33;
/** Pause lengths the student can pick. */
export const PAUSES = [0, 5, 10, 15] as const;

export type Msg = {
  readonly from: Actor;
  readonly to: Actor;
  readonly sent: number;
  readonly arrives: number;
  readonly kind: "ask" | "grant" | "write" | "reject";
  readonly token?: number;
};

export type LeaseEvent = { readonly at: number } & (
  | { readonly kind: "ask"; readonly who: Client }
  | { readonly kind: "wait"; readonly who: Client }
  | { readonly kind: "grant"; readonly who: Client; readonly token: number }
  | { readonly kind: "check"; readonly who: Client; readonly left: number }
  | { readonly kind: "pause"; readonly who: Client }
  | { readonly kind: "expire"; readonly who: Client; readonly token: number }
  | { readonly kind: "wake"; readonly who: Client }
  | { readonly kind: "send"; readonly who: Client; readonly token: number }
  | { readonly kind: "accept"; readonly who: Client; readonly token: number; readonly late: boolean }
  | { readonly kind: "reject"; readonly who: Client; readonly token: number; readonly newest: number }
);

export type Lease = { readonly holder: Client; readonly token: number; readonly from: number; readonly to: number };
export type Write = { readonly by: Client; readonly token: number; readonly at: number; readonly accepted: boolean };

export type LeaseRun = {
  readonly pauseS: number;
  readonly fencing: boolean;
  readonly msgs: readonly Msg[];
  readonly events: readonly LeaseEvent[];
  readonly leases: readonly Lease[];
  readonly pause: { readonly from: number; readonly to: number } | null;
  /** In the order the storage received them. */
  readonly writes: readonly Write[];
  /** The storage accepted an older token after a newer one, so two clients' writes clashed. */
  readonly corrupted: boolean;
  readonly endS: number;
};

const msg = (from: Actor, to: Actor, sent: number, kind: Msg["kind"], token?: number): Msg => ({
  from,
  to,
  sent,
  arrives: sent + FLIGHT_S,
  kind,
  ...(token === undefined ? {} : { token }),
});

export function simulateLease(pauseS: number, fencing: boolean): LeaseRun {
  const t1 = FIRST_TOKEN;
  const t2 = FIRST_TOKEN + 1;
  const grant1 = FLIGHT_S;
  const expire1 = grant1 + LEASE_S;
  const check = grant1 + FLIGHT_S + 0.2;
  const pauseFrom = check + 0.3;
  const wake = pauseFrom + pauseS;
  const c2Asks = 3;

  const leases: Lease[] = [
    { holder: "c1", token: t1, from: grant1, to: expire1 },
    { holder: "c2", token: t2, from: expire1, to: expire1 + LEASE_S },
  ];
  const sends: Msg[] = [msg("c1", "storage", wake, "write", t1), msg("c2", "storage", expire1 + FLIGHT_S, "write", t2)];

  const writes: Write[] = [];
  const replies: Msg[] = [];
  const results: LeaseEvent[] = [];
  let newest = 0;
  for (const w of [...sends].sort((a, b) => a.arrives - b.arrives)) {
    const by = w.from as Client;
    const token = w.token!;
    const accepted = !fencing || token >= newest;
    writes.push({ by, token, at: w.arrives, accepted });
    if (accepted) {
      const lease = leases.find((l) => l.token === token)!;
      results.push({ at: w.arrives, kind: "accept", who: by, token, late: w.arrives > lease.to });
      newest = Math.max(newest, token);
    } else {
      results.push({ at: w.arrives, kind: "reject", who: by, token, newest });
      replies.push(msg("storage", by, w.arrives, "reject", token));
    }
  }
  const corrupted = writes.some((w, i) => w.accepted && writes.slice(0, i).some((v) => v.accepted && v.token > w.token));

  const events: LeaseEvent[] = [
    { at: 0, kind: "ask", who: "c1" },
    { at: grant1, kind: "grant", who: "c1", token: t1 },
    { at: check, kind: "check", who: "c1", left: expire1 - check },
    ...(pauseS > 0
      ? ([
          { at: pauseFrom, kind: "pause", who: "c1" },
          { at: wake, kind: "wake", who: "c1" },
        ] as const)
      : []),
    { at: wake, kind: "send", who: "c1", token: t1 },
    { at: c2Asks, kind: "ask", who: "c2" },
    { at: c2Asks + FLIGHT_S, kind: "wait", who: "c2" },
    { at: expire1, kind: "expire", who: "c1", token: t1 },
    { at: expire1, kind: "grant", who: "c2", token: t2 },
    { at: expire1 + FLIGHT_S, kind: "send", who: "c2", token: t2 },
    ...results,
  ];
  // A stable sort keeps the listed order for events at the same moment.
  events.sort((a, b) => a.at - b.at);

  const msgs = [
    msg("c1", "lock", 0, "ask"),
    msg("lock", "c1", grant1, "grant", t1),
    msg("c2", "lock", c2Asks, "ask"),
    msg("lock", "c2", expire1, "grant", t2),
    ...sends,
    ...replies,
  ];
  // Ends before client 2's lease would run out, so only client 1 is ever left holding an expired lease.
  const endS = Math.max(...msgs.map((m) => m.arrives)) + 1;
  return {
    pauseS,
    fencing,
    msgs,
    events,
    leases,
    pause: pauseS > 0 ? { from: pauseFrom, to: wake } : null,
    writes,
    corrupted,
    endS,
  };
}

/** The lease the lock service has handed out at time `t`, if any. */
export const leaseAt = (run: LeaseRun, t: number): Lease | null =>
  run.leases.find((l) => l.from <= t && t < l.to) ?? null;

/** Whether `who` believes it holds the lease at `t`. It believes so from the grant's arrival until the storage rejects it. */
export function believesAt(run: LeaseRun, who: Client, t: number): boolean {
  const grant = run.msgs.find((m) => m.kind === "grant" && m.to === who)!;
  const reject = run.msgs.find((m) => m.kind === "reject" && m.to === who);
  return t >= grant.arrives && (!reject || t < reject.arrives);
}

/** The writes the storage has taken by `t`, oldest first. */
export const storedAt = (run: LeaseRun, t: number): readonly Write[] => run.writes.filter((w) => w.accepted && w.at <= t);

/** The newest event at or before `t`. */
export function eventAt(run: LeaseRun, t: number): LeaseEvent {
  let last = run.events[0]!;
  for (const e of run.events) if (e.at <= t) last = e;
  return last;
}

export const frozenAt = (run: LeaseRun, t: number): boolean => !!run.pause && run.pause.from <= t && t < run.pause.to;
