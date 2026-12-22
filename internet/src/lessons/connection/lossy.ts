import { PAGE_HTML } from "../shared/trip";

/**
 * A toy TCP sender and receiver on a line that loses whatever the student clicks.
 * Time is in ticks. The view decides how long a tick lasts on screen.
 */

/** The page cut at line breaks into four pieces, so each piece is a few whole lines. */
export const PAGE_PIECES: readonly string[] = (() => {
  const lines = PAGE_HTML.split(/(?<=\n)/);
  return [lines.slice(0, 2), lines.slice(2, 3), lines.slice(3, 5), lines.slice(5)].map((ls) => ls.join(""));
})();

export const utf8Length = (s: string) => new TextEncoder().encode(s).length;

/** One-way trip time across the line. */
export const FLIGHT = 4;
/** Ticks between the first sends of two pieces. */
export const GAP = 1;
/** How long the sender waits for an acknowledgment before it sends again. Longer than a round trip of 8. */
export const RTO = 12;

export type Piece = { readonly seq: number; readonly len: number };

/** One transmission of one piece: "2.0" is the first send of piece 2, "2.1" the first resend. */
export type TxId = `${number}.${number}`;

/** The student lost transmission `tx` at tick `at`. */
export type Drop = { readonly tx: TxId; readonly at: number };

export type Arrival = "in-order" | "held" | "duplicate";

export type NetEvent =
  /** The server sends a piece. It reaches the phone at `end`, or vanishes there when `lost`. */
  | { readonly kind: "send"; readonly t: number; readonly tx: TxId; readonly piece: number; readonly resend: boolean; readonly end: number; readonly lost: boolean }
  /** A piece reaches the phone, which replies at once with an ACK for the next byte it expects. */
  | { readonly kind: "arrive"; readonly t: number; readonly piece: number; readonly state: Arrival; readonly ack: number }
  /** An ACK reaches the server. `fresh` when it acknowledges bytes no earlier ACK did. */
  | { readonly kind: "acked"; readonly t: number; readonly ack: number; readonly fresh: boolean }
  /** The server's one retransmission timer now runs out at `deadline`, or is off. */
  | { readonly kind: "timer"; readonly t: number; readonly deadline: number | null }
  | { readonly kind: "timeout"; readonly t: number; readonly piece: number };

export function piecesOf(lengths: readonly number[]): readonly Piece[] {
  let seq = 0;
  return lengths.map((len) => {
    const p = { seq, len };
    seq += len;
    return p;
  });
}

type Pending =
  | { t: number; k: "send"; piece: number }
  | { t: number; k: "arrive"; piece: number }
  | { t: number; k: "ack-in"; ack: number }
  | { t: number; k: "fire"; deadline: number };

/**
 * Plays the transfer to the end. The receiver acknowledges every piece at once with the next byte it
 * needs. The sender keeps one timer for its oldest unacknowledged byte, as RFC 6298 describes, and
 * resends that piece when the timer runs out. ACKs are never lost here.
 */
export function simulate(lengths: readonly number[], drops: readonly Drop[]): readonly NetEvent[] {
  const pieces = piecesOf(lengths);
  const total = lengths.reduce((a, b) => a + b, 0);
  const out: NetEvent[] = [];
  const queue: (Pending & { order: number })[] = [];
  let order = 0;
  const push = (p: Pending) => queue.push({ ...p, order: order++ });

  const attempts = new Map<number, number>();
  const got = new Set<number>();
  let rcvNext = 0;
  let una = 0;
  let deadline: number | null = null;

  const setTimer = (t: number, d: number | null) => {
    deadline = d;
    out.push({ kind: "timer", t, deadline: d });
    if (d !== null) push({ t: d, k: "fire", deadline: d });
  };

  const transmit = (t: number, piece: number, resend: boolean) => {
    const attempt = attempts.get(piece) ?? 0;
    attempts.set(piece, attempt + 1);
    const tx: TxId = `${piece}.${attempt}`;
    const drop = drops.find((d) => d.tx === tx && d.at >= t && d.at < t + FLIGHT);
    out.push({ kind: "send", t, tx, piece, resend, end: drop ? drop.at : t + FLIGHT, lost: !!drop });
    if (!drop) push({ t: t + FLIGHT, k: "arrive", piece });
    if (deadline === null) setTimer(t, t + RTO);
  };

  pieces.forEach((_, i) => push({ t: i * GAP, k: "send", piece: i }));

  while (queue.length > 0) {
    queue.sort((a, b) => a.t - b.t || a.order - b.order);
    const e = queue.shift()!;
    switch (e.k) {
      case "send":
        transmit(e.t, e.piece, false);
        break;
      case "arrive": {
        const p = pieces[e.piece]!;
        const state: Arrival = got.has(e.piece) ? "duplicate" : p.seq === rcvNext ? "in-order" : "held";
        got.add(e.piece);
        for (let i = pieces.findIndex((q) => q.seq === rcvNext); i >= 0 && got.has(i); i++) rcvNext += pieces[i]!.len;
        out.push({ kind: "arrive", t: e.t, piece: e.piece, state, ack: rcvNext });
        push({ t: e.t + FLIGHT, k: "ack-in", ack: rcvNext });
        break;
      }
      case "ack-in": {
        const fresh = e.ack > una;
        out.push({ kind: "acked", t: e.t, ack: e.ack, fresh });
        if (fresh) {
          una = e.ack;
          setTimer(e.t, una >= total ? null : e.t + RTO);
        }
        break;
      }
      case "fire": {
        if (deadline !== e.deadline) break;
        const piece = pieces.findIndex((q) => q.seq === una);
        out.push({ kind: "timeout", t: e.t, piece });
        deadline = null;
        transmit(e.t, piece, true);
        break;
      }
    }
  }
  return out;
}

/** What the screen shows at tick `t`, read from the events. */
export type Snapshot = {
  /** Pieces on the line, flying from the server to the phone. `progress` runs from 0 at the server to 1 at the phone. */
  readonly flying: readonly { tx: TxId; piece: number; resend: boolean; progress: number }[];
  /** Pieces lost in the last tick, with where on the line they vanished. */
  readonly bursts: readonly { tx: TxId; progress: number }[];
  /** ACKs on the line, flying from the phone back to the server. */
  readonly acks: readonly { ack: number; progress: number; key: string }[];
  /** For each piece, whether the phone holds it and whether it is passed on in order. */
  readonly phone: readonly ("missing" | "held" | "delivered")[];
  /** For each piece, whether the server is still waiting to hear that it arrived. */
  readonly server: readonly ("waiting" | "unacked" | "acked")[];
  /** The next byte the phone asks for. */
  readonly rcvNext: number;
  /** Share of the timer left, from 1 just after it starts to 0 when it runs out. Null when off. */
  readonly timerLeft: number | null;
  readonly timedOut: number | null;
  readonly sent: number;
  readonly resent: number;
  readonly done: boolean;
};

export function snapshot(lengths: readonly number[], events: readonly NetEvent[], t: number): Snapshot {
  const pieces = piecesOf(lengths);
  const past = events.filter((e) => e.t < t);
  const sends = events.filter((e): e is Extract<NetEvent, { kind: "send" }> => e.kind === "send");
  const arrivals = past.filter((e): e is Extract<NetEvent, { kind: "arrive" }> => e.kind === "arrive");
  const acked = past.filter((e): e is Extract<NetEvent, { kind: "acked" }> => e.kind === "acked");
  const rcvNext = arrivals.at(-1)?.ack ?? 0;
  const una = acked.reduce((m, e) => Math.max(m, e.ack), 0);
  const timer = past.filter((e): e is Extract<NetEvent, { kind: "timer" }> => e.kind === "timer").at(-1);
  const timeout = past.filter((e): e is Extract<NetEvent, { kind: "timeout" }> => e.kind === "timeout").at(-1);
  const lastTick = events.reduce((m, e) => Math.max(m, e.t), 0);

  return {
    flying: sends
      .filter((s) => s.t < t && t < s.end)
      .map((s) => ({ tx: s.tx, piece: s.piece, resend: s.resend, progress: (t - s.t) / FLIGHT })),
    bursts: sends.filter((s) => s.lost && s.end <= t && t < s.end + 1).map((s) => ({ tx: s.tx, progress: (s.end - s.t) / FLIGHT })),
    acks: arrivals
      .filter((a) => t < a.t + FLIGHT)
      .map((a) => ({ ack: a.ack, progress: (t - a.t) / FLIGHT, key: `${a.t}-${a.piece}` })),
    phone: pieces.map((p, i) =>
      rcvNext >= p.seq + p.len ? "delivered" : arrivals.some((a) => a.piece === i) ? "held" : "missing",
    ),
    server: pieces.map((p, i) =>
      una >= p.seq + p.len ? "acked" : sends.some((s) => s.piece === i && s.t < t) ? "unacked" : "waiting",
    ),
    rcvNext,
    timerLeft: timer && timer.deadline !== null ? Math.max(0, (timer.deadline - t) / RTO) : null,
    timedOut: timeout && t - timeout.t < 1.5 ? timeout.piece : null,
    sent: sends.filter((s) => s.t < t).length,
    resent: sends.filter((s) => s.t < t && s.resend).length,
    done: t >= lastTick,
  };
}
