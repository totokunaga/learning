/**
 * A phone pays a shop $11 through an app server and a database, as in the book's Example 12-1 and 12-2.
 * Each attempt is a request that flies to the database and a reply that flies back. The reply of a payment's first
 * attempt can be lost on a weak signal, and then the phone times out and the person may retry.
 *
 * Everything the student sees is a function of the attempts made so far and the current tick.
 */

export const AMOUNT = 11;
export const START_BALANCE = 44;
/** Ticks for a request to reach the database, and for a reply to come back. */
export const LEG = 6;
/** Ticks after sending that the phone gives up waiting. */
export const TIMEOUT = 16;
/** Where along the way back a lost reply disappears, from 0 at the database to 1 at the phone. */
export const LOST_AT = 0.7;
export const TICK_MS = 120;

export type Attempt = { readonly payment: number; readonly start: number; readonly replyLost: boolean };

export type Scenario = {
  /** The phone sends an operation ID with every attempt, and the database keeps the IDs it has run. */
  readonly useId: boolean;
  readonly attempts: readonly Attempt[];
};

export type Outcome = "applied" | "duplicate" | "rejected";

export type Ledger = {
  readonly payer: number;
  readonly payee: number;
  /** Operation IDs in the database's requests table. */
  readonly seen: readonly number[];
  /** What the database did with each attempt it has received, in order. */
  readonly results: readonly { readonly attempt: number; readonly outcome: Outcome }[];
};

export type Phone = "idle" | "waiting" | "timedOut" | "paid";

export type Flight = { readonly attempt: number; readonly leg: "request" | "reply"; readonly progress: number; readonly lost: boolean };

export type Frame = { readonly ledger: Ledger; readonly phone: Phone; readonly flights: readonly Flight[] };

/** A short operation ID for payment `n`, in the style of a UUID's first group. */
export const opId = (n: number) => ((n * 2654435761 + 0x7f3a) >>> 0).toString(16).padStart(8, "0").slice(0, 8);

const arrives = (a: Attempt) => a.start + LEG;
const replies = (a: Attempt) => a.start + 2 * LEG;

/** The database's view at tick `t`. With an operation ID, an ID already in the requests table is skipped. */
export function ledgerAt(s: Scenario, t: number): Ledger {
  let payer = START_BALANCE;
  let payee = 0;
  const seen: number[] = [];
  const results: { attempt: number; outcome: Outcome }[] = [];
  const order = s.attempts.map((a, i) => ({ a, i })).filter(({ a }) => arrives(a) <= t).sort((x, y) => arrives(x.a) - arrives(y.a) || x.i - y.i);
  for (const { a, i } of order) {
    let outcome: Outcome;
    if (s.useId && seen.includes(a.payment)) outcome = "duplicate";
    else if (payer < AMOUNT) outcome = "rejected";
    else {
      payer -= AMOUNT;
      payee += AMOUNT;
      if (s.useId) seen.push(a.payment);
      outcome = "applied";
    }
    results.push({ attempt: i, outcome });
  }
  return { payer, payee, seen, results };
}

/** What the phone shows: the state of the newest attempt. */
export function phoneAt(s: Scenario, t: number): Phone {
  const last = s.attempts.at(-1);
  if (!last) return "idle";
  if (!last.replyLost && replies(last) <= t) return "paid";
  if (last.start + TIMEOUT <= t) return "timedOut";
  return "waiting";
}

export function frameAt(s: Scenario, t: number): Frame {
  const flights: Flight[] = [];
  s.attempts.forEach((a, i) => {
    if (t >= a.start && t < arrives(a)) flights.push({ attempt: i, leg: "request", progress: (t - a.start) / LEG, lost: false });
    if (t >= arrives(a) && t < replies(a)) {
      const progress = (t - arrives(a)) / LEG;
      if (!a.replyLost || progress <= LOST_AT) flights.push({ attempt: i, leg: "reply", progress, lost: a.replyLost && progress >= LOST_AT - 1 / LEG });
    }
  });
  return { ledger: ledgerAt(s, t), phone: phoneAt(s, t), flights };
}

/** True once nothing more will change without the student acting. */
export const settled = (s: Scenario, t: number) => s.attempts.every((a) => t >= (a.replyLost ? a.start + TIMEOUT : replies(a)));

export const canPay = (s: Scenario, t: number) => phoneAt(s, t) === "idle" || phoneAt(s, t) === "paid";
export const canRetry = (s: Scenario, t: number) => phoneAt(s, t) === "timedOut";

/** A new payment. Its first reply is lost when the signal is weak. */
export function pay(s: Scenario, t: number, weakSignal: boolean): Scenario {
  const payment = new Set(s.attempts.map((a) => a.payment)).size;
  return { ...s, attempts: [...s.attempts, { payment, start: t, replyLost: weakSignal }] };
}

/** The person taps "try again". The signal has come back, so this reply arrives. */
export function retry(s: Scenario, t: number): Scenario {
  const last = s.attempts.at(-1);
  if (!last) return s;
  return { ...s, attempts: [...s.attempts, { payment: last.payment, start: t, replyLost: false }] };
}

/** True for a few ticks after a lost reply disappears, so the view can mark the spot. */
export const lostNow = (s: Scenario, t: number) =>
  s.attempts.some((a) => a.replyLost && t >= arrives(a) + LOST_AT * LEG && t < arrives(a) + LOST_AT * LEG + 6);

/** What the database did in the last few ticks, so the view can show it next to the database. */
export function recentOutcome(s: Scenario, t: number): Outcome | null {
  const l = ledgerAt(s, t);
  const last = l.results.at(-1);
  if (!last) return null;
  return t - arrives(s.attempts[last.attempt]!) < 8 ? last.outcome : null;
}
