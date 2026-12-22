import { rng } from "../degrade/retry";

export const SERVERS = 100;
export const USERS_PER_SERVER = 10_000;

export const PLANS = ["all-at-once", "waves"] as const;
export type Plan = (typeof PLANS)[number];

/** How many servers run the new version after each wave. */
export const WAVES: Readonly<Record<Plan, readonly number[]>> = {
  "all-at-once": [100],
  waves: [1, 10, 50, 100],
};

export const BUILDS = ["good", "bad"] as const;
export type Build = (typeof BUILDS)[number];

export const ERRORS = {
  /** The share of requests that fail on a healthy server. */
  normal: 0.01,
  /** The share that fails on a server running the bad build. */
  bad: 0.3,
  /** Random wobble in each measurement, up or down. */
  wobble: 0.008,
  /** The monitoring system rolls back when the new servers' error rate goes above this. */
  limit: 0.05,
} as const;

/** Minutes the team watches each wave before the next one. */
export const WATCH = 3;

export type Status = "rolling" | "rolled-back" | "done";

export type Step = {
  readonly minute: number;
  /** Servers running the new version during this minute. */
  readonly updated: number;
  readonly wave: number;
  /** Error rate measured on the servers with the new version. */
  readonly errorRate: number | null;
  readonly status: Status;
  /** Servers that have run the bad build at any point so far. */
  readonly hit: number;
};

/** The order in which servers get the update. The 1% canary is the first server in it. */
export function order(seed: number): readonly number[] {
  const random = rng(seed);
  const ids = Array.from({ length: SERVERS }, (_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return ids;
}

/** Ships `build` by `plan`. Ends when every server has it and the last wave was watched, or when it is rolled back. */
export function rollout(plan: Plan, build: Build, seed: number): readonly Step[] {
  const random = rng(seed + 1);
  const waves = WAVES[plan];
  const steps: Step[] = [];
  let hit = 0;
  for (let wave = 0; wave < waves.length; wave++) {
    const updated = waves[wave]!;
    if (build === "bad") hit = updated;
    for (let watched = 0; watched < WATCH; watched++) {
      const base = build === "good" ? ERRORS.normal : ERRORS.bad;
      const errorRate = base + ERRORS.wobble * (random() * 2 - 1);
      const minute = steps.length;
      steps.push({ minute, updated, wave, errorRate, status: "rolling", hit });
      if (errorRate > ERRORS.limit) {
        steps.push({ minute: minute + 1, updated: 0, wave, errorRate: null, status: "rolled-back", hit });
        return steps;
      }
    }
  }
  const last = steps.at(-1)!;
  steps.push({ ...last, minute: last.minute + 1, errorRate: null, status: "done" });
  return steps;
}

export const usersHit = (s: Step) => s.hit * USERS_PER_SERVER;
