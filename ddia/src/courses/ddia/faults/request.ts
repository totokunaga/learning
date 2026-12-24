/**
 * One request from node A to node B and back, with one thing going wrong.
 * The fates follow the list in DDIA chapter 8, page 278.
 */
export const FATES = ["ok", "requestLost", "requestQueued", "crashed", "paused", "replyLost", "replyDelayed"] as const;
export type Fate = (typeof FATES)[number];

/** Time for a packet to cross the network one way, in ms. */
export const ONE_WAY_MS = 100;
/** Time B needs to handle the request, in ms. */
export const WORK_MS = 50;
/** What a full queue, a pause, or a slow link adds, in ms. */
export const EXTRA_MS = 600;
/** When the reply reaches A if nothing goes wrong. */
export const NORMAL_REPLY_MS = 2 * ONE_WAY_MS + WORK_MS;

/** A point on a packet's path: `along` is 0 at the sender and 1 at the receiver. */
export type Key = readonly [ms: number, along: number];

export type Packet = {
  readonly kind: "request" | "reply";
  /** Sorted by time. Two keys with the same `along` mean the packet waits in a queue there. */
  readonly keys: readonly Key[];
  /** The packet vanishes at its last key instead of arriving. */
  readonly lost: boolean;
};

export type BState = "idle" | "working" | "paused" | "down";

export type Trace = {
  readonly fate: Fate;
  readonly timeoutMs: number;
  readonly packets: readonly Packet[];
  /** B's state from each time on, sorted by time. */
  readonly b: readonly (readonly [ms: number, state: BState])[];
  /** When B handled the request, or null if it never did. */
  readonly handledAt: number | null;
  /** When the reply reached A, or null if it never did. */
  readonly replyAt: number | null;
  /** What A saw: a reply within the timeout, or nothing. */
  readonly seen: "reply" | "timeout";
  /** When A stopped waiting: the reply's arrival, or the timeout. */
  readonly decidedAt: number;
  /** When the last thing in the trace happens. */
  readonly endMs: number;
};

const D = ONE_WAY_MS;
const HALF = D / 2;
/** Where on the wire a lost packet vanishes, as in an unplugged cable. */
const LOST_AT = 0.3;

/** A packet that crosses in one go. */
const straight = (kind: Packet["kind"], start: number): Packet => ({
  kind,
  keys: [
    [start, 0],
    [start + D, 1],
  ],
  lost: false,
});

/** A packet that waits `EXTRA_MS` in the switch queue halfway across. */
const queued = (kind: Packet["kind"], start: number): Packet => ({
  kind,
  keys: [
    [start, 0],
    [start + HALF, 0.5],
    [start + HALF + EXTRA_MS, 0.5],
    [start + D + EXTRA_MS, 1],
  ],
  lost: false,
});

/** A packet dropped at `along`. */
const dropped = (kind: Packet["kind"], start: number, along: number): Packet => ({
  kind,
  keys: [
    [start, 0],
    [start + D * along, along],
  ],
  lost: true,
});

type Story = Pick<Trace, "packets" | "b" | "handledAt">;

/** B works on the request from `at`, then sends the reply with `reply`. */
function handled(at: number, before: Trace["b"], reply: (start: number) => Packet, request: Packet): Story {
  return {
    packets: [request, reply(at + WORK_MS)],
    b: [...before, [at, "working"], [at + WORK_MS, "idle"]],
    handledAt: at,
  };
}

function story(fate: Fate): Story {
  const req = straight("request", 0);
  switch (fate) {
    case "ok":
      return handled(D, [[0, "idle"]], (s) => straight("reply", s), req);
    case "requestLost":
      return { packets: [dropped("request", 0, LOST_AT)], b: [[0, "idle"]], handledAt: null };
    case "requestQueued":
      return handled(D + EXTRA_MS, [[0, "idle"]], (s) => straight("reply", s), queued("request", 0));
    case "crashed":
      return { packets: [dropped("request", 0, 1)], b: [[0, "down"]], handledAt: null };
    case "paused":
      return handled(
        D + EXTRA_MS,
        [
          [0, "idle"],
          [D, "paused"],
        ],
        (s) => straight("reply", s),
        req,
      );
    case "replyLost":
      return handled(D, [[0, "idle"]], (s) => dropped("reply", s, LOST_AT), req);
    case "replyDelayed":
      return handled(D, [[0, "idle"]], (s) => queued("reply", s), req);
  }
}

export function simulate(fate: Fate, timeoutMs: number): Trace {
  const s = story(fate);
  const reply = s.packets.find((p) => p.kind === "reply" && !p.lost);
  const replyAt = reply ? reply.keys.at(-1)![0] : null;
  const seen = replyAt !== null && replyAt <= timeoutMs ? "reply" : "timeout";
  const decidedAt = seen === "reply" ? replyAt! : timeoutMs;
  const last = Math.max(decidedAt, ...s.packets.map((p) => p.keys.at(-1)![0]), ...s.b.map(([ms]) => ms));
  return { fate, timeoutMs, ...s, replyAt, seen, decidedAt, endMs: last + 150 };
}

/** Where a packet is at `ms`, from 0 to 1, or null when it is not on the wire. */
export function positionAt(p: Packet, ms: number): number | null {
  const first = p.keys[0]!;
  const last = p.keys.at(-1)!;
  if (ms < first[0] || ms > last[0]) return null;
  for (let i = 1; i < p.keys.length; i++) {
    const [t1, a1] = p.keys[i]!;
    const [t0, a0] = p.keys[i - 1]!;
    if (ms <= t1) return t1 === t0 ? a1 : a0 + ((a1 - a0) * (ms - t0)) / (t1 - t0);
  }
  return last[1];
}

/** B's state at `ms`. */
export function bStateAt(trace: Trace, ms: number): BState {
  let state: BState = trace.b[0]![1];
  for (const [at, s] of trace.b) if (at <= ms) state = s;
  return state;
}

/** Everything A can observe: when it stopped waiting, and whether a reply came. */
export const aView = (trace: Trace) => ({ seen: trace.seen, at: trace.decidedAt });
