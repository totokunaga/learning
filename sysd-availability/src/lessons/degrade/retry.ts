/** How a client waits before it tries a failed request again. */
export const POLICIES = ["immediate", "fixed", "backoff"] as const;
export type Policy = (typeof POLICIES)[number];

/** One time step is one second. */
export const SIM = {
  clients: 300,
  /** Requests the server can answer in one second. */
  capacity: 60,
  /** More than capacity × topple requests in one second knock the server over again. A simplification. */
  topple: 2,
  /** The server is down for the first seconds of the run. */
  outage: 8,
  /** Seconds a knocked-over server takes to restart. */
  restart: 4,
  seconds: 60,
  fixedDelay: 4,
  /** Exponential backoff: the longest wait before attempt n is min(cap, 2^n) seconds. */
  cap: 32,
} as const;

export type Frame = {
  readonly t: number;
  /** Requests that reached the server this second. */
  readonly arrivals: number;
  readonly served: number;
  readonly up: boolean;
  /** The server fell over this second. */
  readonly toppled: boolean;
  /** Clients still without an answer at the end of this second. */
  readonly waiting: number;
};

/** A small seeded random number generator (mulberry32), so a run can be replayed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Seconds to wait after failed attempt number `attempt` (1 for the first failure). */
export function delay(policy: Policy, attempt: number, random: () => number): number {
  switch (policy) {
    case "immediate":
      return 1;
    case "fixed":
      return SIM.fixedDelay;
    case "backoff":
      return 1 + Math.floor(random() * Math.min(SIM.cap, 2 ** attempt));
  }
}

type Client = { nextAt: number; attempt: number; done: boolean };

/**
 * Every client was using the service when it went down, so all of them send at second 0 and fail.
 * Each one then retries by `policy` until the server answers it.
 */
export function simulate(policy: Policy, seed: number): readonly Frame[] {
  const random = rng(seed);
  const clients: Client[] = Array.from({ length: SIM.clients }, () => ({ nextAt: 0, attempt: 0, done: false }));
  let downUntil = SIM.outage;
  const frames: Frame[] = [];
  for (let t = 0; t < SIM.seconds; t++) {
    const senders = clients.filter((c) => !c.done && c.nextAt === t);
    const up = t >= downUntil;
    const toppled = up && senders.length > SIM.capacity * SIM.topple;
    if (toppled) downUntil = t + SIM.restart;
    const served = up && !toppled ? Math.min(senders.length, SIM.capacity) : 0;
    shuffle(senders, random).forEach((c, i) => {
      if (i < served) c.done = true;
      else {
        c.attempt += 1;
        c.nextAt = t + delay(policy, c.attempt, random);
      }
    });
    frames.push({ t, arrivals: senders.length, served, up: up && !toppled, toppled, waiting: clients.filter((c) => !c.done).length });
  }
  return frames;
}

function shuffle<V>(xs: V[], random: () => number): V[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [xs[i], xs[j]] = [xs[j]!, xs[i]!];
  }
  return xs;
}

/** The second when the last client got its answer, or null if some never did. */
export const allServedAt = (frames: readonly Frame[]) => frames.find((f) => f.waiting === 0)?.t ?? null;
export const topples = (frames: readonly Frame[]) => frames.filter((f) => f.toppled).length;
