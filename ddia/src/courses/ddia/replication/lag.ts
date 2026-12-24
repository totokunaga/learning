/**
 * Users post a comment, then reload after a fixed delay. Each reload reads from a follower whose
 * replication lag is random: most lags are short and a few are long, an exponential distribution.
 * A reload is stale when the follower has not applied the comment yet.
 */

export type Trial = { readonly lagMs: number; readonly stale: boolean };

export type LagInput = {
  readonly meanLagMs: number;
  readonly reloadAfterMs: number;
  readonly users: number;
  /** Read each user's own comments from the leader, which always has them. */
  readonly ownFromLeader: boolean;
  readonly seed?: number;
};

export function trials({ meanLagMs, reloadAfterMs, users, ownFromLeader, seed = 42 }: LagInput): Trial[] {
  let x = seed;
  const rand = () => {
    x = (x * 1103515245 + 12345) % 2 ** 31;
    return (x + 0.5) / 2 ** 31;
  };
  return Array.from({ length: users }, () => {
    const lagMs = -meanLagMs * Math.log(1 - rand());
    return { lagMs, stale: !ownFromLeader && lagMs > reloadAfterMs };
  });
}

/** The expected share of stale reloads, for the chart's curve. */
export const expectedStale = (meanLagMs: number, reloadAfterMs: number) => Math.exp(-reloadAfterMs / meanLagMs);

export const staleShare = (ts: readonly Trial[]) => ts.filter((t) => t.stale).length / ts.length;
